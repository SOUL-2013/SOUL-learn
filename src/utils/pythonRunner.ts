export interface PythonRunResult {
  stdout: string;
  error: string | null;
  steps: number;
}

type PyVal = unknown;
type Env = Record<string, PyVal>;

interface PyFunc {
  __pyFunc: true;
  name: string;
  params: string[];
  body: Stmt[];
  closure: Env;
}

class ReturnSignal {
  value: PyVal;
  constructor(value: PyVal) {
    this.value = value;
  }
}

class BreakSignal {}
class ContinueSignal {}

interface Stmt {
  lineNo: number;
  indent: number;
  raw: string;
  children: Stmt[];
}

function isPyFunc(v: PyVal): v is PyFunc {
  return Boolean(v && typeof v === 'object' && (v as PyFunc).__pyFunc === true);
}

function pyStr(v: PyVal): string {
  if (v === null || v === undefined) return 'None';
  if (typeof v === 'boolean') return v ? 'True' : 'False';
  if (typeof v === 'number') return Object.is(v, -0) ? '0' : String(v);
  if (typeof v === 'string') return v;
  if (Array.isArray(v)) return '[' + v.map(pyRepr).join(', ') + ']';
  if (typeof v === 'object') {
    const entries = Object.entries(v as Record<string, PyVal>).map(
      ([k, val]) => `${pyRepr(k)}: ${pyRepr(val)}`
    );
    return '{' + entries.join(', ') + '}';
  }
  return String(v);
}

function pyRepr(v: PyVal): string {
  if (typeof v === 'string') return `'${v}'`;
  return pyStr(v);
}

function pyTruthy(v: PyVal): boolean {
  if (v === null || v === undefined || v === false || v === 0 || v === '') return false;
  if (Array.isArray(v)) return v.length > 0;
  if (typeof v === 'object') return Object.keys(v as object).length > 0;
  return true;
}

function stripInlineComment(line: string): string {
  let quote: string | null = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quote) {
      if (ch === '\\') {
        i++;
      } else if (ch === quote) {
        quote = null;
      }
    } else {
      if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === '#') {
        return line.slice(0, i).replace(/\s+$/, '');
      }
    }
  }
  return line.replace(/\s+$/, '');
}

function parseBlocks(source: string): Stmt[] {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const flat: Stmt[] = [];

  for (let idx = 0; idx < lines.length; idx++) {
    const cleaned = stripInlineComment(lines[idx]);
    if (!cleaned.trim()) continue;
    const indentMatch = cleaned.match(/^(\s*)/);
    const indent = indentMatch ? indentMatch[1].replace(/\t/g, '    ').length : 0;
    flat.push({
      lineNo: idx + 1,
      indent,
      raw: cleaned.trim(),
      children: [],
    });
  }

  function buildTree(startIndex: number, minIndent: number): { nodes: Stmt[]; nextIndex: number } {
    const nodes: Stmt[] = [];
    let i = startIndex;
    while (i < flat.length) {
      const cur = flat[i];
      if (cur.indent < minIndent) break;
      if (nodes.length > 0 && cur.indent > nodes[0].indent) {
        throw new Error(`IndentationError on line ${cur.lineNo}: unexpected indent`);
      }
      const stmt: Stmt = { ...cur, children: [] };
      i++;
      if (i < flat.length && flat[i].indent > stmt.indent) {
        const sub = buildTree(i, flat[i].indent);
        stmt.children = sub.nodes;
        i = sub.nextIndex;
      }
      nodes.push(stmt);
    }
    return { nodes, nextIndex: i };
  }

  if (flat.length === 0) return [];
  if (flat[0].indent > 0) {
    throw new Error(`IndentationError on line ${flat[0].lineNo}: unexpected indent`);
  }
  return buildTree(0, 0).nodes;
}

function splitTopLevel(expr: string, delimiter: string): string[] {
  const parts: string[] = [];
  let depthParen = 0;
  let depthBracket = 0;
  let depthBrace = 0;
  let quote: string | null = null;
  let start = 0;

  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (quote) {
      if (ch === '\\') i++;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === '(') depthParen++;
    else if (ch === ')') depthParen--;
    else if (ch === '[') depthBracket++;
    else if (ch === ']') depthBracket--;
    else if (ch === '{') depthBrace++;
    else if (ch === '}') depthBrace--;
    else if (
      depthParen === 0 &&
      depthBracket === 0 &&
      depthBrace === 0 &&
      expr.slice(i, i + delimiter.length) === delimiter
    ) {
      parts.push(expr.slice(start, i).trim());
      start = i + delimiter.length;
      i += delimiter.length - 1;
    }
  }
  parts.push(expr.slice(start).trim());
  return parts;
}

function findTopLevelAssign(stmt: string): { target: string; op: string; value: string } | null {
  let depthParen = 0;
  let depthBracket = 0;
  let depthBrace = 0;
  let quote: string | null = null;

  for (let i = 0; i < stmt.length; i++) {
    const ch = stmt[i];
    if (quote) {
      if (ch === '\\') i++;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === '(') depthParen++;
    else if (ch === ')') depthParen--;
    else if (ch === '[') depthBracket++;
    else if (ch === ']') depthBracket--;
    else if (ch === '{') depthBrace++;
    else if (ch === '}') depthBrace--;
    else if (depthParen === 0 && depthBracket === 0 && depthBrace === 0) {
      const two = stmt.slice(i, i + 2);
      if (two === '==' || two === '!=' || two === '<=' || two === '>=') {
        i++;
        continue;
      }
      if (two === '+=' || two === '-=' || two === '*=' || two === '/=') {
        return {
          target: stmt.slice(0, i).trim(),
          op: two,
          value: stmt.slice(i + 2).trim(),
        };
      }
      if (ch === '=') {
        return {
          target: stmt.slice(0, i).trim(),
          op: '=',
          value: stmt.slice(i + 1).trim(),
        };
      }
    }
  }
  return null;
}

export function runPythonCode(source: string, maxSteps = 5000): PythonRunResult {
  const outputLines: string[] = [];
  let steps = 0;

  const tick = (lineNo: number) => {
    steps += 1;
    if (steps > maxSteps) {
      throw new Error(`Execution limit (${maxSteps} steps) exceeded near line ${lineNo}. Check for an infinite loop.`);
    }
  };

  function lookupVar(name: string, envStack: Env[]): PyVal {
    for (let i = envStack.length - 1; i >= 0; i--) {
      if (Object.prototype.hasOwnProperty.call(envStack[i], name)) {
        return envStack[i][name];
      }
    }
    throw new Error(`NameError: name '${name}' is not defined`);
  }

  function assignVar(name: string, val: PyVal, envStack: Env[]) {
    envStack[envStack.length - 1][name] = val;
  }

  function evalBuiltins(name: string, args: PyVal[]): { handled: boolean; value?: PyVal } {
    switch (name) {
      case 'print': {
        outputLines.push(args.map(pyStr).join(' '));
        return { handled: true, value: null };
      }
      case 'len': {
        const x = args[0];
        if (typeof x === 'string' || Array.isArray(x)) return { handled: true, value: x.length };
        if (x && typeof x === 'object') return { handled: true, value: Object.keys(x as object).length };
        throw new Error('TypeError: object has no len()');
      }
      case 'range': {
        let start = 0;
        let stop = 0;
        let step = 1;
        if (args.length === 1) {
          stop = Number(args[0]);
        } else if (args.length === 2) {
          start = Number(args[0]);
          stop = Number(args[1]);
        } else if (args.length === 3) {
          start = Number(args[0]);
          stop = Number(args[1]);
          step = Number(args[2]);
        }
        if (step === 0) throw new Error('ValueError: range() arg 3 must not be zero');
        const res: number[] = [];
        if (step > 0) {
          for (let i = start; i < stop && res.length < 2000; i += step) res.push(i);
        } else {
          for (let i = start; i > stop && res.length < 2000; i += step) res.push(i);
        }
        return { handled: true, value: res };
      }
      case 'int':
        return { handled: true, value: parseInt(String(args[0]), 10) };
      case 'float':
        return { handled: true, value: parseFloat(String(args[0])) };
      case 'str':
        return { handled: true, value: pyStr(args[0]) };
      case 'bool':
        return { handled: true, value: pyTruthy(args[0]) };
      case 'abs':
        return { handled: true, value: Math.abs(Number(args[0])) };
      case 'round': {
        const num = Number(args[0]);
        const digits = args.length > 1 ? Number(args[1]) : 0;
        const factor = 10 ** digits;
        return { handled: true, value: Math.round(num * factor) / factor };
      }
      case 'sum': {
        const arr = Array.isArray(args[0]) ? (args[0] as number[]) : [];
        return { handled: true, value: arr.reduce((a, b) => Number(a) + Number(b), 0) };
      }
      case 'min': {
        const arr = args.length === 1 && Array.isArray(args[0]) ? args[0] : args;
        return { handled: true, value: Math.min(...arr.map(Number)) };
      }
      case 'max': {
        const arr = args.length === 1 && Array.isArray(args[0]) ? args[0] : args;
        return { handled: true, value: Math.max(...arr.map(Number)) };
      }
      case 'sorted': {
        const arr = Array.isArray(args[0]) ? [...args[0]] : [];
        return {
          handled: true,
          value: arr.sort((a, b) => (typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b)))),
        };
      }
      case 'enumerate': {
        const arr = Array.isArray(args[0]) ? args[0] : [];
        const start = args.length > 1 ? Number(args[1]) : 0;
        return { handled: true, value: arr.map((v, idx) => [idx + start, v]) };
      }
      case 'type': {
        const v = args[0];
        if (typeof v === 'number') return { handled: true, value: Number.isInteger(v) ? "<class 'int'>" : "<class 'float'>" };
        if (typeof v === 'string') return { handled: true, value: "<class 'str'>" };
        if (typeof v === 'boolean') return { handled: true, value: "<class 'bool'>" };
        if (Array.isArray(v)) return { handled: true, value: "<class 'list'>" };
        if (v === null) return { handled: true, value: "<class 'NoneType'>" };
        return { handled: true, value: "<class 'dict'>" };
      }
      default:
        return { handled: false };
    }
  }

  function callPyFunction(fn: PyFunc, args: PyVal[], lineNo: number): PyVal {
    const localEnv: Env = { ...fn.closure };
    fn.params.forEach((p, idx) => {
      localEnv[p] = idx < args.length ? args[idx] : null;
    });
    const fnStack = [localEnv];
    try {
      execBlock(fn.body, fnStack);
    } catch (sig) {
      if (sig instanceof ReturnSignal) {
        return sig.value;
      }
      throw sig;
    }
    tick(lineNo);
    return null;
  }

  function evalMethod(target: PyVal, method: string, args: PyVal[]): PyVal {
    if (typeof target === 'string') {
      switch (method) {
        case 'upper': return target.toUpperCase();
        case 'lower': return target.toLowerCase();
        case 'strip': return target.trim();
        case 'split': return args.length ? target.split(String(args[0])) : target.trim().split(/\s+/);
        case 'replace': return target.split(String(args[0])).join(String(args[1]));
        case 'join': return Array.isArray(args[0]) ? args[0].map(pyStr).join(target) : '';
        case 'startswith': return target.startsWith(String(args[0]));
        case 'endswith': return target.endsWith(String(args[0]));
        case 'title': return target.replace(/\b\w/g, (c) => c.toUpperCase());
        default: throw new Error(`AttributeError: 'str' object has no attribute '${method}'`);
      }
    }
    if (Array.isArray(target)) {
      switch (method) {
        case 'append': target.push(args[0]); return null;
        case 'pop': return args.length ? target.splice(Number(args[0]), 1)[0] : target.pop();
        case 'reverse': target.reverse(); return null;
        case 'sort': target.sort((a, b) => (typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b)))); return null;
        case 'count': return target.filter((x) => x === args[0]).length;
        default: throw new Error(`AttributeError: 'list' object has no attribute '${method}'`);
      }
    }
    if (target && typeof target === 'object') {
      const obj = target as Record<string, PyVal>;
      switch (method) {
        case 'keys': return Object.keys(obj);
        case 'values': return Object.values(obj);
        case 'items': return Object.entries(obj);
        case 'get': return Object.prototype.hasOwnProperty.call(obj, String(args[0])) ? obj[String(args[0])] : (args[1] ?? null);
        default: throw new Error(`AttributeError: 'dict' object has no attribute '${method}'`);
      }
    }
    throw new Error(`AttributeError: cannot call '${method}'`);
  }

  function evalExpr(rawExpr: string, envStack: Env[], lineNo: number): PyVal {
    const expr = rawExpr.trim();
    if (!expr) return null;

    // Strip matching outer parentheses
    if (expr.startsWith('(') && expr.endsWith(')')) {
      let depth = 0;
      let quote: string | null = null;
      let wrapsAll = true;
      for (let i = 0; i < expr.length; i++) {
        const ch = expr[i];
        if (quote) {
          if (ch === '\\') i++;
          else if (ch === quote) quote = null;
          continue;
        }
        if (ch === '"' || ch === "'") quote = ch;
        else if (ch === '(') depth++;
        else if (ch === ')') {
          depth--;
          if (depth === 0 && i < expr.length - 1) {
            wrapsAll = false;
            break;
          }
        }
      }
      if (wrapsAll) return evalExpr(expr.slice(1, -1), envStack, lineNo);
    }

    // Ternary: a if cond else b
    const ternaryParts = splitTopLevelWordOp(expr, 'if');
    if (ternaryParts) {
      const elseParts = splitTopLevelWordOp(ternaryParts.right, 'else');
      if (elseParts) {
        const condVal = evalExpr(elseParts.left, envStack, lineNo);
        return pyTruthy(condVal)
          ? evalExpr(ternaryParts.left, envStack, lineNo)
          : evalExpr(elseParts.right, envStack, lineNo);
      }
    }

    // Boolean operators: or, and, not
    const orSplit = splitTopLevelWordOp(expr, 'or');
    if (orSplit) {
      const left = evalExpr(orSplit.left, envStack, lineNo);
      return pyTruthy(left) ? left : evalExpr(orSplit.right, envStack, lineNo);
    }
    const andSplit = splitTopLevelWordOp(expr, 'and');
    if (andSplit) {
      const left = evalExpr(andSplit.left, envStack, lineNo);
      return pyTruthy(left) ? evalExpr(andSplit.right, envStack, lineNo) : left;
    }
    if (/^not\s+/.test(expr)) {
      return !pyTruthy(evalExpr(expr.replace(/^not\s+/, ''), envStack, lineNo));
    }

    // Comparisons: ==, !=, <=, >=, <, >, in, not in
    for (const op of ['==', '!=', '<=', '>=', '<', '>', ' not in ', ' in '] as const) {
      const split = op.includes(' ')
        ? splitTopLevelLiteralOp(expr, op)
        : splitTopLevelLiteralOp(expr, op);
      if (split) {
        const l = evalExpr(split.left, envStack, lineNo);
        const r = evalExpr(split.right, envStack, lineNo);
        if (op === '==') return JSON.stringify(l) === JSON.stringify(r);
        if (op === '!=') return JSON.stringify(l) !== JSON.stringify(r);
        if (op === '<=') return Number(l) <= Number(r);
        if (op === '>=') return Number(l) >= Number(r);
        if (op === '<') return Number(l) < Number(r);
        if (op === '>') return Number(l) > Number(r);
        if (op === ' in ') {
          if (typeof r === 'string') return r.includes(String(l));
          if (Array.isArray(r)) return r.some((x) => JSON.stringify(x) === JSON.stringify(l));
          if (r && typeof r === 'object') return Object.prototype.hasOwnProperty.call(r, String(l));
          return false;
        }
        if (op === ' not in ') {
          if (typeof r === 'string') return !r.includes(String(l));
          if (Array.isArray(r)) return !r.some((x) => JSON.stringify(x) === JSON.stringify(l));
          if (r && typeof r === 'object') return !Object.prototype.hasOwnProperty.call(r, String(l));
          return true;
        }
      }
    }

    // Binary + / - (right-to-left scan for lowest precedence left-associative)
    const addSub = splitLastTopLevelAddSub(expr);
    if (addSub) {
      const l = evalExpr(addSub.left, envStack, lineNo);
      const r = evalExpr(addSub.right, envStack, lineNo);
      if (addSub.op === '+') {
        if (typeof l === 'string' || typeof r === 'string') return pyStr(l) + pyStr(r);
        if (Array.isArray(l) && Array.isArray(r)) return [...l, ...r];
        return Number(l) + Number(r);
      }
      return Number(l) - Number(r);
    }

    // Binary * / // %
    const mulDiv = splitLastTopLevelMulDiv(expr);
    if (mulDiv) {
      const l = evalExpr(mulDiv.left, envStack, lineNo);
      const r = evalExpr(mulDiv.right, envStack, lineNo);
      if (mulDiv.op === '*') {
        if (typeof l === 'string') return l.repeat(Math.max(0, Number(r)));
        if (Array.isArray(l)) {
          const out: PyVal[] = [];
          for (let k = 0; k < Number(r); k++) out.push(...l);
          return out;
        }
        return Number(l) * Number(r);
      }
      if (mulDiv.op === '/') {
        if (Number(r) === 0) throw new Error('ZeroDivisionError: division by zero');
        return Number(l) / Number(r);
      }
      if (mulDiv.op === '//') {
        if (Number(r) === 0) throw new Error('ZeroDivisionError: integer division by zero');
        return Math.floor(Number(l) / Number(r));
      }
      return ((Number(l) % Number(r)) + Number(r)) % Number(r);
    }

    // Unary +/-
    if (expr.startsWith('-') && !expr.startsWith('--')) {
      return -Number(evalExpr(expr.slice(1), envStack, lineNo));
    }
    if (expr.startsWith('+')) {
      return +Number(evalExpr(expr.slice(1), envStack, lineNo));
    }

    // Power **
    const powSplit = splitTopLevelLiteralOp(expr, '**');
    if (powSplit) {
      return Number(evalExpr(powSplit.left, envStack, lineNo)) ** Number(evalExpr(powSplit.right, envStack, lineNo));
    }

    // f-string: f"..." or f'...'
    if ((expr.startsWith('f"') && expr.endsWith('"')) || (expr.startsWith("f'") && expr.endsWith("'"))) {
      const inner = expr.slice(2, -1);
      return inner.replace(/\{([^}]+)\}/g, (_, code) => pyStr(evalExpr(code, envStack, lineNo)));
    }

    // String literal
    if ((expr.startsWith('"') && expr.endsWith('"')) || (expr.startsWith("'") && expr.endsWith("'"))) {
      return expr.slice(1, -1).replace(/\\n/g, '\n').replace(/\\t/g, '\t');
    }

    // Numbers & Booleans & None
    if (/^\d+(\.\d+)?$/.test(expr)) return Number(expr);
    if (expr === 'True') return true;
    if (expr === 'False') return false;
    if (expr === 'None') return null;

    // List literal or list comprehension
    if (expr.startsWith('[') && expr.endsWith(']')) {
      const inner = expr.slice(1, -1).trim();
      if (!inner) return [];
      const compMatch = inner.match(/^(.+?)\s+for\s+([A-Za-z_]\w*)\s+in\s+(.+?)(?:\s+if\s+(.+))?$/);
      if (compMatch) {
        const [, itemExpr, iterVar, iterableExpr, filterExpr] = compMatch;
        const iterable = evalExpr(iterableExpr, envStack, lineNo);
        if (!Array.isArray(iterable)) throw new Error('TypeError: object is not iterable');
        const result: PyVal[] = [];
        for (const el of iterable) {
          const compEnv: Env = { [iterVar]: el };
          envStack.push(compEnv);
          try {
            if (!filterExpr || pyTruthy(evalExpr(filterExpr, envStack, lineNo))) {
              result.push(evalExpr(itemExpr, envStack, lineNo));
            }
          } finally {
            envStack.pop();
          }
        }
        return result;
      }
      return splitTopLevel(inner, ',').filter(Boolean).map((item) => evalExpr(item, envStack, lineNo));
    }

    // Dict literal
    if (expr.startsWith('{') && expr.endsWith('}')) {
      const inner = expr.slice(1, -1).trim();
      if (!inner) return {};
      const out: Record<string, PyVal> = {};
      for (const pair of splitTopLevel(inner, ',')) {
        const [kExpr, vExpr] = splitTopLevel(pair, ':');
        const key = pyStr(evalExpr(kExpr, envStack, lineNo));
        out[key] = evalExpr(vExpr, envStack, lineNo);
      }
      return out;
    }

    // Method call or function call or indexing postfix
    const callMatch = matchTrailingCall(expr);
    if (callMatch) {
      const args = callMatch.argsRaw
        ? splitTopLevel(callMatch.argsRaw, ',').filter(Boolean).map((a) => evalExpr(a, envStack, lineNo))
        : [];
      const dotIdx = findLastTopLevelDot(callMatch.callee);
      if (dotIdx !== -1) {
        const targetExpr = callMatch.callee.slice(0, dotIdx);
        const methodName = callMatch.callee.slice(dotIdx + 1).trim();
        const targetVal = evalExpr(targetExpr, envStack, lineNo);
        return evalMethod(targetVal, methodName, args);
      }
      const fnName = callMatch.callee.trim();
      const builtin = evalBuiltins(fnName, args);
      if (builtin.handled) return builtin.value;
      const fnVal = lookupVar(fnName, envStack);
      if (isPyFunc(fnVal)) return callPyFunction(fnVal, args, lineNo);
      throw new Error(`TypeError: '${fnName}' is not callable`);
    }

    // Indexing/Slicing: target[idx] or target[a:b]
    const indexMatch = matchTrailingBracket(expr);
    if (indexMatch) {
      const targetVal = evalExpr(indexMatch.target, envStack, lineNo);
      const sliceParts = splitTopLevel(indexMatch.indexRaw, ':');
      if (sliceParts.length > 1) {
        const startRaw = sliceParts[0] ? Number(evalExpr(sliceParts[0], envStack, lineNo)) : 0;
        const endRaw = sliceParts[1] ? Number(evalExpr(sliceParts[1], envStack, lineNo)) : undefined;
        if (typeof targetVal === 'string' || Array.isArray(targetVal)) {
          return targetVal.slice(startRaw, endRaw);
        }
      }
      const keyVal = evalExpr(indexMatch.indexRaw, envStack, lineNo);
      if (typeof targetVal === 'string' || Array.isArray(targetVal)) {
        let idx = Number(keyVal);
        if (idx < 0) idx = targetVal.length + idx;
        if (idx < 0 || idx >= targetVal.length) throw new Error('IndexError: index out of range');
        return targetVal[idx];
      }
      if (targetVal && typeof targetVal === 'object') {
        const keyStr = pyStr(keyVal);
        if (!Object.prototype.hasOwnProperty.call(targetVal, keyStr)) {
          throw new Error(`KeyError: '${keyStr}'`);
        }
        return (targetVal as Record<string, PyVal>)[keyStr];
      }
      throw new Error('TypeError: object is not subscriptable');
    }

    // Plain identifier
    if (/^[A-Za-z_]\w*$/.test(expr)) {
      return lookupVar(expr, envStack);
    }

    throw new Error(`SyntaxError on line ${lineNo}: could not parse '${expr}'`);
  }

  function execBlock(stmts: Stmt[], envStack: Env[]) {
    for (let i = 0; i < stmts.length; i++) {
      const stmt = stmts[i];
      tick(stmt.lineNo);
      const raw = stmt.raw;

      if (raw === 'pass') continue;
      if (raw === 'break') throw new BreakSignal();
      if (raw === 'continue') throw new ContinueSignal();
      if (raw.startsWith('return')) {
        const rest = raw.slice(6).trim();
        throw new ReturnSignal(rest ? evalExpr(rest, envStack, stmt.lineNo) : null);
      }

      // Function definition
      const defMatch = raw.match(/^def\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*:$/);
      if (defMatch) {
        const [, fnName, paramStr] = defMatch;
        const params = paramStr.split(',').map((p) => p.trim()).filter(Boolean);
        const closure = Object.assign({}, ...envStack);
        const fnObj: PyFunc = {
          __pyFunc: true,
          name: fnName,
          params,
          body: stmt.children,
          closure,
        };
        closure[fnName] = fnObj;
        assignVar(fnName, fnObj, envStack);
        continue;
      }

      // if / elif / else chain
      if (/^if\s+.+:$/.test(raw)) {
        const condExpr = raw.slice(2, -1).trim();
        let executed = false;
        if (pyTruthy(evalExpr(condExpr, envStack, stmt.lineNo))) {
          execBlock(stmt.children, envStack);
          executed = true;
        }
        while (i + 1 < stmts.length && (/^elif\s+.+:$/.test(stmts[i + 1].raw) || stmts[i + 1].raw === 'else:')) {
          i++;
          const branch = stmts[i];
          if (executed) continue;
          if (branch.raw === 'else:') {
            execBlock(branch.children, envStack);
            executed = true;
          } else {
            const elifExpr = branch.raw.slice(4, -1).trim();
            if (pyTruthy(evalExpr(elifExpr, envStack, branch.lineNo))) {
              execBlock(branch.children, envStack);
              executed = true;
            }
          }
        }
        continue;
      }

      // for loop (supports tuple unpacking like `for idx, val in enumerate(items):`)
      const forMatch = raw.match(/^for\s+(.+?)\s+in\s+(.+):$/);
      if (forMatch) {
        const [, targetStr, iterExpr] = forMatch;
        const iterable = evalExpr(iterExpr, envStack, stmt.lineNo);
        const items = typeof iterable === 'string' ? iterable.split('') : Array.isArray(iterable) ? iterable : [];
        const targetNames = targetStr.split(',').map((t) => t.trim());
        for (const item of items) {
          tick(stmt.lineNo);
          if (targetNames.length > 1 && Array.isArray(item)) {
            targetNames.forEach((t, idx) => assignVar(t, item[idx], envStack));
          } else {
            assignVar(targetNames[0], item, envStack);
          }
          try {
            execBlock(stmt.children, envStack);
          } catch (sig) {
            if (sig instanceof BreakSignal) break;
            if (sig instanceof ContinueSignal) continue;
            throw sig;
          }
        }
        continue;
      }

      // while loop
      const whileMatch = raw.match(/^while\s+(.+):$/);
      if (whileMatch) {
        const condExpr = whileMatch[1];
        while (pyTruthy(evalExpr(condExpr, envStack, stmt.lineNo))) {
          tick(stmt.lineNo);
          try {
            execBlock(stmt.children, envStack);
          } catch (sig) {
            if (sig instanceof BreakSignal) break;
            if (sig instanceof ContinueSignal) continue;
            throw sig;
          }
        }
        continue;
      }

      // try / except
      if (raw === 'try:') {
        try {
          execBlock(stmt.children, envStack);
        } catch (err) {
          if (err instanceof ReturnSignal || err instanceof BreakSignal || err instanceof ContinueSignal) {
            throw err;
          }
          if (i + 1 < stmts.length && /^except(\s+.*)?:\s*$/.test(stmts[i + 1].raw)) {
            i++;
            execBlock(stmts[i].children, envStack);
          } else {
            throw err;
          }
        }
        continue;
      }

      // Assignments (=, +=, -=, *=, /=)
      const assign = findTopLevelAssign(raw);
      if (assign) {
        const rhsVal = evalExpr(assign.value, envStack, stmt.lineNo);
        const targetBracket = matchTrailingBracket(assign.target);
        if (targetBracket && assign.op === '=') {
          const obj = evalExpr(targetBracket.target, envStack, stmt.lineNo);
          const key = evalExpr(targetBracket.indexRaw, envStack, stmt.lineNo);
          if (Array.isArray(obj)) {
            obj[Number(key)] = rhsVal;
          } else if (obj && typeof obj === 'object') {
            (obj as Record<string, PyVal>)[pyStr(key)] = rhsVal;
          }
          continue;
        }
        const targets = splitTopLevel(assign.target, ',');
        if (targets.length > 1 && Array.isArray(rhsVal)) {
          targets.forEach((t, idx) => assignVar(t, rhsVal[idx], envStack));
          continue;
        }
        const varName = assign.target;
        if (assign.op === '=') {
          assignVar(varName, rhsVal, envStack);
        } else {
          const cur = lookupVar(varName, envStack);
          if (assign.op === '+=') {
            assignVar(
              varName,
              typeof cur === 'string' || typeof rhsVal === 'string'
                ? pyStr(cur) + pyStr(rhsVal)
                : Number(cur) + Number(rhsVal),
              envStack
            );
          } else if (assign.op === '-=') assignVar(varName, Number(cur) - Number(rhsVal), envStack);
          else if (assign.op === '*=') assignVar(varName, Number(cur) * Number(rhsVal), envStack);
          else if (assign.op === '/=') assignVar(varName, Number(cur) / Number(rhsVal), envStack);
        }
        continue;
      }

      // Expression statement (e.g. print(...), list.append(...))
      evalExpr(raw, envStack, stmt.lineNo);
    }
  }

  try {
    const blocks = parseBlocks(source);
    const globalEnv: Env = {};
    execBlock(blocks, [globalEnv]);
    return {
      stdout: outputLines.join('\n'),
      error: null,
      steps,
    };
  } catch (err) {
    return {
      stdout: outputLines.join('\n'),
      error: err instanceof Error ? err.message : String(err),
      steps,
    };
  }
}

// Helpers for expression scanning
function splitTopLevelWordOp(expr: string, word: string): { left: string; right: string } | null {
  let dp = 0;
  let db = 0;
  let dc = 0;
  let quote: string | null = null;
  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (quote) {
      if (ch === '\\') i++;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '(') dp++;
    else if (ch === ')') dp--;
    else if (ch === '[') db++;
    else if (ch === ']') db--;
    else if (ch === '{') dc++;
    else if (ch === '}') dc--;
    else if (dp === 0 && db === 0 && dc === 0) {
      if (
        expr.slice(i, i + word.length) === word &&
        (i === 0 || /\s/.test(expr[i - 1])) &&
        (i + word.length === expr.length || /\s/.test(expr[i + word.length]))
      ) {
        return {
          left: expr.slice(0, i).trim(),
          right: expr.slice(i + word.length).trim(),
        };
      }
    }
  }
  return null;
}

function splitTopLevelLiteralOp(expr: string, op: string): { left: string; right: string } | null {
  let dp = 0;
  let db = 0;
  let dc = 0;
  let quote: string | null = null;
  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (quote) {
      if (ch === '\\') i++;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '(') dp++;
    else if (ch === ')') dp--;
    else if (ch === '[') db++;
    else if (ch === ']') db--;
    else if (ch === '{') dc++;
    else if (ch === '}') dc--;
    else if (dp === 0 && db === 0 && dc === 0 && expr.slice(i, i + op.length) === op) {
      if (op === '<' || op === '>') {
        if (expr[i + 1] === '=') continue;
      }
      if (op === '*' && expr.slice(i, i + 2) === '**') continue;
      return { left: expr.slice(0, i).trim(), right: expr.slice(i + op.length).trim() };
    }
  }
  return null;
}

function splitLastTopLevelAddSub(expr: string): { left: string; op: '+' | '-'; right: string } | null {
  let dp = 0;
  let db = 0;
  let dc = 0;
  let quote: string | null = null;
  let found: { idx: number; op: '+' | '-' } | null = null;
  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (quote) {
      if (ch === '\\') i++;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '(') dp++;
    else if (ch === ')') dp--;
    else if (ch === '[') db++;
    else if (ch === ']') db--;
    else if (ch === '{') dc++;
    else if (ch === '}') dc--;
    else if (dp === 0 && db === 0 && dc === 0 && (ch === '+' || ch === '-') && i > 0) {
      const prev = expr.slice(0, i).trimEnd();
      const prevChar = prev[prev.length - 1];
      if (prevChar && !'+-*/%(=,[{:'.includes(prevChar) && !/\b(in|or|and|not|return)$/.test(prev)) {
        found = { idx: i, op: ch };
      }
    }
  }
  if (!found) return null;
  return {
    left: expr.slice(0, found.idx).trim(),
    op: found.op,
    right: expr.slice(found.idx + 1).trim(),
  };
}

function splitLastTopLevelMulDiv(expr: string): { left: string; op: '*' | '/' | '//' | '%'; right: string } | null {
  let dp = 0;
  let db = 0;
  let dc = 0;
  let quote: string | null = null;
  let found: { idx: number; op: '*' | '/' | '//' | '%' } | null = null;
  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (quote) {
      if (ch === '\\') i++;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '(') dp++;
    else if (ch === ')') dp--;
    else if (ch === '[') db++;
    else if (ch === ']') db--;
    else if (ch === '{') dc++;
    else if (ch === '}') dc--;
    else if (dp === 0 && db === 0 && dc === 0) {
      if (expr.slice(i, i + 2) === '**') {
        i++;
        continue;
      }
      if (expr.slice(i, i + 2) === '//') {
        found = { idx: i, op: '//' };
        i++;
        continue;
      }
      if (ch === '*' || ch === '/' || ch === '%') {
        found = { idx: i, op: ch };
      }
    }
  }
  if (!found) return null;
  return {
    left: expr.slice(0, found.idx).trim(),
    op: found.op,
    right: expr.slice(found.idx + found.op.length).trim(),
  };
}

function matchTrailingCall(expr: string): { callee: string; argsRaw: string } | null {
  if (!expr.endsWith(')')) return null;
  let depth = 0;
  let quote: string | null = null;
  for (let i = expr.length - 1; i >= 0; i--) {
    const ch = expr[i];
    if (quote) {
      if (ch === quote && expr[i - 1] !== '\\') quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === ')') depth++;
    else if (ch === '(') {
      depth--;
      if (depth === 0) {
        const callee = expr.slice(0, i).trim();
        if (!callee || /[\s+\-*/%<>=!]/.test(callee.replace(/\./g, '_'))) {
          // Ensure callee is an identifier or chain like obj.method
          if (!/^[A-Za-z_][\w.]*$/.test(callee) && !callee.endsWith(')') && !callee.endsWith(']')) {
            return null;
          }
        }
        return { callee, argsRaw: expr.slice(i + 1, -1).trim() };
      }
    }
  }
  return null;
}

function matchTrailingBracket(expr: string): { target: string; indexRaw: string } | null {
  if (!expr.endsWith(']')) return null;
  let depth = 0;
  let quote: string | null = null;
  for (let i = expr.length - 1; i >= 0; i--) {
    const ch = expr[i];
    if (quote) {
      if (ch === quote && expr[i - 1] !== '\\') quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === ']') depth++;
    else if (ch === '[') {
      depth--;
      if (depth === 0) {
        const target = expr.slice(0, i).trim();
        if (!target) return null;
        return { target, indexRaw: expr.slice(i + 1, -1).trim() };
      }
    }
  }
  return null;
}

function findLastTopLevelDot(expr: string): number {
  let dp = 0;
  let db = 0;
  let quote: string | null = null;
  for (let i = expr.length - 1; i >= 0; i--) {
    const ch = expr[i];
    if (quote) {
      if (ch === quote && expr[i - 1] !== '\\') quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === ')') dp++;
    else if (ch === '(') dp--;
    else if (ch === ']') db++;
    else if (ch === '[') db--;
    else if (dp === 0 && db === 0 && ch === '.') return i;
  }
  return -1;
}
