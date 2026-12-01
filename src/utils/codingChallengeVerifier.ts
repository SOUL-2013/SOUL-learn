import { runPythonCode, type PythonRunResult } from './pythonRunner';

export type CodingTrackId = 'html' | 'css' | 'python';

export interface CodingChallengeCheck {
  /** Substrings or regex patterns required in HTML (case-insensitive) */
  requiredHtmlPatterns?: { pattern: RegExp; hint: string }[];
  /** Substrings or regex patterns required in CSS (case-insensitive) */
  requiredCssPatterns?: { pattern: RegExp; hint: string }[];
  /** Exact or pattern match against Python stdout */
  expectedStdoutIncludes?: string[];
  /** Required patterns in Python source code */
  requiredPythonPatterns?: { pattern: RegExp; hint: string }[];
}

export interface ChallengeResult {
  passed: boolean;
  message: string;
  pythonResult?: PythonRunResult;
}

export function verifyCodingChallenge(
  track: CodingTrackId,
  input: { html?: string; css?: string; python?: string },
  check: CodingChallengeCheck
): ChallengeResult {
  if (track === 'html' || track === 'css') {
    const htmlCode = input.html || '';
    const cssCode = input.css || '';

    for (const rule of check.requiredHtmlPatterns || []) {
      if (!rule.pattern.test(htmlCode)) {
        return { passed: false, message: `HTML check: ${rule.hint}` };
      }
    }

    for (const rule of check.requiredCssPatterns || []) {
      if (!rule.pattern.test(cssCode)) {
        return { passed: false, message: `CSS check: ${rule.hint}` };
      }
    }

    return {
      passed: true,
      message: 'All HTML & CSS checks passed. Module completed.',
    };
  }

  const pyCode = input.python || '';
  for (const rule of check.requiredPythonPatterns || []) {
    if (!rule.pattern.test(pyCode)) {
      return { passed: false, message: `Code check: ${rule.hint}` };
    }
  }

  const pyRes = runPythonCode(pyCode);
  if (pyRes.error) {
    return {
      passed: false,
      message: `Python error: ${pyRes.error}`,
      pythonResult: pyRes,
    };
  }

  for (const expected of check.expectedStdoutIncludes || []) {
    if (!pyRes.stdout.includes(expected)) {
      return {
        passed: false,
        message: `Expected output to include "${expected}", got "${pyRes.stdout || '(empty output)'}".`,
        pythonResult: pyRes,
      };
    }
  }

  return {
    passed: true,
    message: 'Python output verified. Module completed.',
    pythonResult: pyRes,
  };
}
