import test from 'node:test';
import assert from 'node:assert/strict';
import { runPythonCode } from './pythonRunner';
import { verifyCodingChallenge } from './codingChallengeVerifier';
import { CODING_MODULES } from '../data/codingCourses';

test('runPythonCode executes variables, arithmetic, f-strings, and loops', () => {
  const res = runPythonCode(`
name = "SOUL"
squares = []
for i in range(1, 5):
    squares.append(i * i)
print(f"{name}: {squares}")
`);
  assert.equal(res.error, null);
  assert.equal(res.stdout, 'SOUL: [1, 4, 9, 16]');
});

test('runPythonCode supports recursive functions, conditionals, and dictionaries', () => {
  const res = runPythonCode(`
def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

scores = {"html": 95, "python": 98}
print(factorial(5), scores["python"])
`);
  assert.equal(res.error, null);
  assert.equal(res.stdout, '120 98');
});

test('runPythonCode halts infinite loops safely with step guard', () => {
  const res = runPythonCode(`
x = 1
while x > 0:
    x += 1
`, 200);
  assert.ok(res.error && res.error.includes('Execution limit'));
});

test('verifyCodingChallenge validates HTML, CSS, and Python tasks accurately', () => {
  const htmlFail = verifyCodingChallenge(
    'html',
    { html: '<p>Hello</p>' },
    { requiredHtmlPatterns: [{ pattern: /<h1[^>]*>.*<\/h1>/i, hint: 'Include an <h1> heading.' }] }
  );
  assert.equal(htmlFail.passed, false);

  const htmlPass = verifyCodingChallenge(
    'html',
    { html: '<h1>Portfolio</h1><a href="https://example.com">Link</a>' },
    {
      requiredHtmlPatterns: [
        { pattern: /<h1[^>]*>.*<\/h1>/is, hint: 'Include an <h1> heading.' },
        { pattern: /<a\s+[^>]*href=/i, hint: 'Include an <a> link with href.' },
      ],
    }
  );
  assert.equal(htmlPass.passed, true);

  const pyPass = verifyCodingChallenge(
    'python',
    { python: 'for n in range(1, 4):\n    print(n * 10)' },
    {
      requiredPythonPatterns: [{ pattern: /\bfor\b/, hint: 'Use a for loop.' }],
      expectedStdoutIncludes: ['10', '20', '30'],
    }
  );
  assert.equal(pyPass.passed, true);
});

test('all 25 HTML, CSS, and Python course modules pass with their reference solutions', () => {
  assert.equal(CODING_MODULES.length, 25);
  for (const mod of CODING_MODULES) {
    const result = verifyCodingChallenge(
      mod.courseId,
      {
        html: mod.solutionHtml,
        css: mod.solutionCss,
        python: mod.solutionPython,
      },
      mod.check
    );
    assert.equal(result.passed, true, `Module ${mod.id} failed: ${result.message}`);
  }
});
