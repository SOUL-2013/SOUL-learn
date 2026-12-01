import type { CodingChallengeCheck, CodingTrackId } from '../utils/codingChallengeVerifier';

export interface CodingModule {
  id: string;
  courseId: CodingTrackId;
  order: number;
  title: string;
  durationMinutes: number;
  concept: string;
  keySyntax: string;
  challengePrompt: string;
  hint: string;
  starterHtml?: string;
  starterCss?: string;
  starterPython?: string;
  solutionHtml?: string;
  solutionCss?: string;
  solutionPython?: string;
  check: CodingChallengeCheck;
}

export interface CodingCourseTrack {
  id: CodingTrackId;
  title: string;
  subtitle: string;
  level: string;
  description: string;
  totalMinutes: number;
}

export const CODING_COURSES: CodingCourseTrack[] = [
  {
    id: 'html',
    title: 'HTML5 Full Course',
    subtitle: '8 Interactive Modules · Semantic Markup to Accessible Forms',
    level: 'Beginner to Practical',
    description:
      'Master document structure, links, media, tables, semantic landmarks, accessible forms, and build a complete multi-section portfolio page.',
    totalMinutes: 120,
  },
  {
    id: 'css',
    title: 'CSS3 & Modern Layout Full Course',
    subtitle: '8 Interactive Modules · Box Model, Flexbox, Grid & Responsive UI',
    level: 'Beginner to Intermediate',
    description:
      'Learn selectors, typography, box model spacing, Flexbox alignment, CSS Grid layouts, media queries, hover transitions, and build a responsive card UI.',
    totalMinutes: 145,
  },
  {
    id: 'python',
    title: 'Python Programming Full Course',
    subtitle: '9 Interactive Modules · Variables, Loops, Functions & Data Structures',
    level: 'Beginner to Problem Solving',
    description:
      'Write and execute real Python code in your browser: variables, f-strings, conditionals, loops, lists, dictionaries, functions, comprehensions, and a Grade Analyzer capstone.',
    totalMinutes: 170,
  },
];

export const CODING_MODULES: CodingModule[] = [
  // ================= HTML5 FULL COURSE (8 MODULES) =================
  {
    id: 'html-1-headings',
    courseId: 'html',
    order: 1,
    title: '01. Headings, Paragraphs & Hierarchy',
    durationMinutes: 12,
    concept:
      'HTML uses heading tags (<h1> to <h6>) for page hierarchy and <p> tags for body paragraphs. Always keep one main <h1> per page.',
    keySyntax: '<h1>Main Title</h1>\n<h2>Section</h2>\n<p>Paragraph text</p>',
    challengePrompt:
      'Add a main <h1> heading with your page title, an <h2> subheading, and at least one <p> paragraph introducing yourself.',
    hint: 'Wrap your main title inside <h1>...</h1>, add <h2>...</h2>, and write a sentence inside <p>...</p>.',
    starterHtml: `<main>
  <!-- Add your h1, h2, and paragraph below -->
  <h1>Welcome to My Page</h1>
</main>`,
    starterCss: `body { font-family: system-ui, sans-serif; padding: 24px; color: #0f172a; }
h1 { color: #1d4ed8; margin-bottom: 8px; }`,
    solutionHtml: `<main>
  <h1>Welcome to My Developer Page</h1>
  <h2>About Me</h2>
  <p>I am learning HTML5 and building structured web pages.</p>
</main>`,
    solutionCss: `body { font-family: system-ui, sans-serif; padding: 24px; color: #0f172a; }
h1 { color: #1d4ed8; margin-bottom: 8px; }`,
    check: {
      requiredHtmlPatterns: [
        { pattern: /<h1[^>]*>[^<]+<\/h1>/i, hint: 'Include a non-empty <h1> heading.' },
        { pattern: /<h2[^>]*>[^<]+<\/h2>/i, hint: 'Include an <h2> subheading.' },
        { pattern: /<p[^>]*>[^<]+<\/p>/i, hint: 'Include a <p> paragraph.' },
      ],
    },
  },
  {
    id: 'html-2-lists-links',
    courseId: 'html',
    order: 2,
    title: '02. Lists & Hyperlinks',
    durationMinutes: 15,
    concept:
      'Use <ul> for unordered bullet lists, <ol> for numbered steps, and <a href="..."> to link to external resources or sections.',
    keySyntax: '<ul>\n  <li>Item</li>\n</ul>\n<a href="https://example.com">Visit</a>',
    challengePrompt:
      'Create a <ul> list with at least two <li> skills, and add an <a> hyperlink with a valid href attribute.',
    hint: 'Example: <ul><li>HTML</li><li>Python</li></ul> and <a href="https://developer.mozilla.org">MDN Docs</a>.',
    starterHtml: `<section>
  <h2>Core Skills</h2>
  <ul>
    <li>HTML5 Structure</li>
  </ul>
  <!-- Add another <li> item and an <a href="..."> link -->
</section>`,
    starterCss: `body { font-family: system-ui, sans-serif; padding: 24px; }
a { color: #2563eb; font-weight: 600; }`,
    solutionHtml: `<section>
  <h2>Core Skills</h2>
  <ul>
    <li>HTML5 Structure</li>
    <li>CSS3 Layouts</li>
  </ul>
  <p>Reference: <a href="https://developer.mozilla.org">MDN Web Docs</a></p>
</section>`,
    solutionCss: `body { font-family: system-ui, sans-serif; padding: 24px; }
a { color: #2563eb; font-weight: 600; }`,
    check: {
      requiredHtmlPatterns: [
        { pattern: /<ul[^>]*>[\s\S]*<li[^>]*>[\s\S]*<li[^>]*>/i, hint: 'Include a <ul> containing at least two <li> items.' },
        { pattern: /<a\s+[^>]*href=["'][^"']+["'][^>]*>[\s\S]+<\/a>/i, hint: 'Include an <a> link with a non-empty href.' },
      ],
    },
  },
  {
    id: 'html-3-images-figure',
    courseId: 'html',
    order: 3,
    title: '03. Media, Images & Alt Text',
    durationMinutes: 14,
    concept:
      'Every <img> element needs a src URL and descriptive alt text for screen readers. Wrapping media in <figure> and <figcaption> gives semantic context.',
    keySyntax: '<figure>\n  <img src="url" alt="Description" />\n  <figcaption>Caption</figcaption>\n</figure>',
    challengePrompt:
      'Create a <figure> containing an <img> with a descriptive alt attribute and a <figcaption> caption.',
    hint: 'You can use an inline SVG data URL or "/src/assets/images/coding_lab_preview_1796035968183.jpg" for src.',
    starterHtml: `<figure>
  <img src="/src/assets/images/coding_lab_preview_1796035968183.jpg" />
  <!-- Add alt text on img and a <figcaption> below -->
</figure>`,
    starterCss: `body { font-family: system-ui, sans-serif; padding: 20px; }
img { max-width: 100%; border-radius: 10px; }
figcaption { margin-top: 8px; font-size: 13px; color: #475569; }`,
    solutionHtml: `<figure>
  <img src="/src/assets/images/coding_lab_preview_1796035968183.jpg" alt="Modern coding workspace preview" />
  <figcaption>SOUL Interactive Coding Studio</figcaption>
</figure>`,
    solutionCss: `body { font-family: system-ui, sans-serif; padding: 20px; }
img { max-width: 100%; border-radius: 10px; }
figcaption { margin-top: 8px; font-size: 13px; color: #475569; }`,
    check: {
      requiredHtmlPatterns: [
        { pattern: /<figure[^>]*>[\s\S]*<\/figure>/i, hint: 'Wrap the image in a <figure> tag.' },
        { pattern: /<img\s+[^>]*alt=["'][^"']{3,}["']/i, hint: 'Give your <img> a descriptive alt attribute.' },
        { pattern: /<figcaption[^>]*>[^<]+<\/figcaption>/i, hint: 'Add a <figcaption> inside <figure>.' },
      ],
    },
  },
  {
    id: 'html-4-semantics',
    courseId: 'html',
    order: 4,
    title: '04. Semantic Page Landmarks',
    durationMinutes: 15,
    concept:
      'Instead of nesting anonymous <div> elements everywhere, semantic HTML uses <header>, <nav>, <main>, <article>, and <footer> so assistive tools understand page regions.',
    keySyntax: '<header>...</header>\n<main><article>...</article></main>\n<footer>...</footer>',
    challengePrompt:
      'Build a semantic skeleton containing <header>, <nav>, <main> (with an <article>), and <footer>.',
    hint: 'Ensure all four landmarks (<header>, <nav>, <main>, <footer>) and at least one <article> exist.',
    starterHtml: `<header>
  <strong>DevJournal</strong>
  <!-- Add <nav> links here -->
</header>
<main>
  <article>
    <h1>Why Semantic HTML Matters</h1>
    <p>Screen readers navigate faster with landmarks.</p>
  </article>
</main>
<!-- Add <footer> below -->`,
    starterCss: `body { font-family: system-ui, sans-serif; margin: 0; color: #0f172a; }
header, footer { background: #f1f5f9; padding: 14px 20px; }
main { padding: 20px; }`,
    solutionHtml: `<header>
  <strong>DevJournal</strong>
  <nav><a href="#articles">Articles</a> · <a href="#about">About</a></nav>
</header>
<main>
  <article>
    <h1>Why Semantic HTML Matters</h1>
    <p>Screen readers navigate faster with landmarks.</p>
  </article>
</main>
<footer>Copyright 2026</footer>`,
    solutionCss: `body { font-family: system-ui, sans-serif; margin: 0; color: #0f172a; }
header, footer { background: #f1f5f9; padding: 14px 20px; }
main { padding: 20px; }`,
    check: {
      requiredHtmlPatterns: [
        { pattern: /<header[^>]*>[\s\S]*<\/header>/i, hint: 'Include a <header> landmark.' },
        { pattern: /<nav[^>]*>[\s\S]*<\/nav>/i, hint: 'Include a <nav> navigation block.' },
        { pattern: /<main[^>]*>[\s\S]*<article[^>]*>[\s\S]*<\/article>[\s\S]*<\/main>/i, hint: 'Place an <article> inside <main>.' },
        { pattern: /<footer[^>]*>[\s\S]*<\/footer>/i, hint: 'Include a <footer> landmark.' },
      ],
    },
  },
  {
    id: 'html-5-tables',
    courseId: 'html',
    order: 5,
    title: '05. Structured Data Tables',
    durationMinutes: 15,
    concept:
      'Use <table> for tabular data with <thead> for column headers (<th>) and <tbody> for rows (<tr>) and cells (<td>).',
    keySyntax: '<table>\n  <thead><tr><th>Course</th><th>Hours</th></tr></thead>\n  <tbody><tr><td>HTML</td><td>4</td></tr></tbody>\n</table>',
    challengePrompt:
      'Create a <table> with a <thead> row of <th> headers and at least two <tr> data rows inside <tbody>.',
    hint: 'Make sure both <thead> and <tbody> exist, with at least two <tr> rows inside <tbody>.',
    starterHtml: `<table>
  <thead>
    <tr>
      <th>Module</th>
      <th>Status</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>HTML5</td>
      <td>Active</td>
    </tr>
    <!-- Add a second row here -->
  </tbody>
</table>`,
    starterCss: `body { font-family: system-ui, sans-serif; padding: 20px; }
table { width: 100%; border-collapse: collapse; }
th, td { border: 1px solid #cbd5e1; padding: 10px; text-align: left; }
th { background: #f8fafc; }`,
    solutionHtml: `<table>
  <thead>
    <tr>
      <th>Module</th>
      <th>Status</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>HTML5</td>
      <td>Active</td>
    </tr>
    <tr>
      <td>CSS3</td>
      <td>Next</td>
    </tr>
  </tbody>
</table>`,
    solutionCss: `body { font-family: system-ui, sans-serif; padding: 20px; }
table { width: 100%; border-collapse: collapse; }
th, td { border: 1px solid #cbd5e1; padding: 10px; text-align: left; }
th { background: #f8fafc; }`,
    check: {
      requiredHtmlPatterns: [
        { pattern: /<table[^>]*>[\s\S]*<thead[^>]*>[\s\S]*<th[^>]*>/i, hint: 'Include <table> with <thead> and <th> headers.' },
        { pattern: /<tbody[^>]*>[\s\S]*<tr[^>]*>[\s\S]*<td[^>]*>[\s\S]*<tr[^>]*>[\s\S]*<td[^>]*>/i, hint: 'Include at least two <tr> rows with <td> cells inside <tbody>.' },
      ],
    },
  },
  {
    id: 'html-6-forms',
    courseId: 'html',
    order: 6,
    title: '06. Accessible Forms & Validation',
    durationMinutes: 18,
    concept:
      'Forms collect user input via <form>, <label for="...">, <input>, <select>, and <button type="submit">. Pairing labels with IDs makes inputs clickable and accessible.',
    keySyntax: '<label for="email">Email</label>\n<input id="email" type="email" required />',
    challengePrompt:
      'Build a <form> containing a <label> linked to a required email <input type="email"> and a submit <button>.',
    hint: 'Add <label for="user-email">Email</label>, <input id="user-email" type="email" required />, and <button type="submit">Join</button>.',
    starterHtml: `<form onsubmit="event.preventDefault(); document.getElementById('msg').textContent='Submitted!';">
  <h2>Newsletter Signup</h2>
  <!-- Add label, required email input, and submit button -->
  <p id="msg"></p>
</form>`,
    starterCss: `body { font-family: system-ui, sans-serif; padding: 24px; }
input { display: block; margin: 6px 0 12px; padding: 8px; border: 1px solid #94a3b8; border-radius: 6px; }
button { background: #2563eb; color: #fff; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; }`,
    solutionHtml: `<form onsubmit="event.preventDefault(); document.getElementById('msg').textContent='Submitted!';">
  <h2>Newsletter Signup</h2>
  <label for="user-email">Email Address</label>
  <input id="user-email" type="email" required placeholder="you@example.com" />
  <button type="submit">Subscribe</button>
  <p id="msg"></p>
</form>`,
    solutionCss: `body { font-family: system-ui, sans-serif; padding: 24px; }
input { display: block; margin: 6px 0 12px; padding: 8px; border: 1px solid #94a3b8; border-radius: 6px; }
button { background: #2563eb; color: #fff; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; }`,
    check: {
      requiredHtmlPatterns: [
        { pattern: /<form[^>]*>[\s\S]*<\/form>/i, hint: 'Wrap inputs inside a <form> element.' },
        { pattern: /<label\s+[^>]*for=["'][^"']+["'][^>]*>/i, hint: 'Connect a <label for="..."> to your input.' },
        { pattern: /<input\s+[^>]*type=["']email["'][^>]*required/i, hint: 'Include <input type="email" required />.' },
        { pattern: /<button[^>]*type=["']submit["'][^>]*>/i, hint: 'Include a <button type="submit">.' },
      ],
    },
  },
  {
    id: 'html-7-accessibility',
    courseId: 'html',
    order: 7,
    title: '07. Interactive Details & ARIA Attributes',
    durationMinutes: 14,
    concept:
      'HTML5 includes native disclosure widgets (<details> and <summary>) and ARIA attributes (like aria-label) for icon-only or status controls without extra JavaScript.',
    keySyntax: '<details>\n  <summary>View Hint</summary>\n  <p>Hidden answer revealed cleanly.</p>\n</details>',
    challengePrompt:
      'Create an interactive FAQ using <details> and <summary>, plus a button with a clear aria-label attribute.',
    hint: 'Add <details><summary>Question</summary><p>Answer</p></details> and <button aria-label="Close notice">×</button>.',
    starterHtml: `<section>
  <h2>Course FAQ</h2>
  <details>
    <summary>Do I need extra tools for HTML?</summary>
    <p>No, every web browser renders HTML natively.</p>
  </details>
  <!-- Add an accessible button with aria-label below -->
</section>`,
    starterCss: `body { font-family: system-ui, sans-serif; padding: 24px; }
details { border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; margin-bottom: 12px; }
summary { font-weight: 600; cursor: pointer; }`,
    solutionHtml: `<section>
  <h2>Course FAQ</h2>
  <details>
    <summary>Do I need extra tools for HTML?</summary>
    <p>No, every web browser renders HTML natively.</p>
  </details>
  <button type="button" aria-label="Dismiss FAQ section">Dismiss</button>
</section>`,
    solutionCss: `body { font-family: system-ui, sans-serif; padding: 24px; }
details { border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; margin-bottom: 12px; }
summary { font-weight: 600; cursor: pointer; }`,
    check: {
      requiredHtmlPatterns: [
        { pattern: /<details[^>]*>[\s\S]*<summary[^>]*>[\s\S]+<\/summary>[\s\S]*<\/details>/i, hint: 'Include a <details> block with a <summary>.' },
        { pattern: /<button[^>]*aria-label=["'][^"']+["'][^>]*>/i, hint: 'Include a <button> with an aria-label attribute.' },
      ],
    },
  },
  {
    id: 'html-8-capstone',
    courseId: 'html',
    order: 8,
    title: '08. Capstone: Developer Portfolio Page',
    durationMinutes: 17,
    concept:
      'Combine headings, semantic landmarks, project lists, and a contact form into a complete single-page developer portfolio.',
    keySyntax: '<header> + <main> (<section> Projects) + <form> Contact + <footer>',
    challengePrompt:
      'Build a portfolio with <header>, <main>, an <h1> name, a <ul> projects list, and a contact <form> inside <section>.',
    hint: 'Ensure <header>, <main>, <h1>, <ul><li>...</li></ul>, and <form> are all present.',
    starterHtml: `<header>
  <nav><a href="#projects">Projects</a> · <a href="#contact">Contact</a></nav>
</header>
<main>
  <h1>Aarav — Web & Python Developer</h1>
  <section id="projects">
    <h2>Projects</h2>
    <ul>
      <li>Calculator App</li>
    </ul>
  </section>
  <!-- Add a contact <section id="contact"> with a <form> -->
</main>`,
    starterCss: `body { font-family: system-ui, sans-serif; margin: 0; padding: 24px; color: #0f172a; }
section { margin-top: 20px; padding: 16px; border: 1px solid #e2e8f0; border-radius: 10px; }`,
    solutionHtml: `<header>
  <nav><a href="#projects">Projects</a> · <a href="#contact">Contact</a></nav>
</header>
<main>
  <h1>Aarav — Web & Python Developer</h1>
  <section id="projects">
    <h2>Projects</h2>
    <ul>
      <li>Calculator App</li>
      <li>Student Grade Analyzer</li>
    </ul>
  </section>
  <section id="contact">
    <h2>Contact Me</h2>
    <form>
      <label for="msg">Message</label>
      <input id="msg" type="text" required />
      <button type="submit">Send</button>
    </form>
  </section>
</main>`,
    solutionCss: `body { font-family: system-ui, sans-serif; margin: 0; padding: 24px; color: #0f172a; }
section { margin-top: 20px; padding: 16px; border: 1px solid #e2e8f0; border-radius: 10px; }`,
    check: {
      requiredHtmlPatterns: [
        { pattern: /<header[^>]*>/i, hint: 'Include a <header>.' },
        { pattern: /<main[^>]*>[\s\S]*<h1[^>]*>[\s\S]*<\/h1>/i, hint: 'Include an <h1> inside <main>.' },
        { pattern: /<ul[^>]*>[\s\S]*<li[^>]*>/i, hint: 'Include a <ul> list of projects.' },
        { pattern: /<form[^>]*>[\s\S]*<button[^>]*>/i, hint: 'Include a contact <form> with a <button>.' },
      ],
    },
  },

  // ================= CSS3 FULL COURSE (8 MODULES) =================
  {
    id: 'css-1-selectors',
    courseId: 'css',
    order: 1,
    title: '01. Selectors, Classes & Specificity',
    durationMinutes: 15,
    concept:
      'CSS targets elements by tag (p), class (.card), or ID (#hero). Classes are reusable and have higher specificity than plain element selectors.',
    keySyntax: '.highlight { color: #2563eb; font-weight: 700; }',
    challengePrompt:
      'Style the `.badge` class in CSS with a `background` (or `background-color`) and `color`, and set `.title` font-size.',
    hint: 'Add `.badge { background: #1d4ed8; color: #ffffff; padding: 4px 10px; }` and `.title { font-size: 24px; }`.',
    starterHtml: `<div class="card">
  <span class="badge">CSS3 Module</span>
  <h1 class="title">Mastering Selectors</h1>
  <p>Classes keep styles reusable and clean.</p>
</div>`,
    starterCss: `body { font-family: system-ui, sans-serif; padding: 24px; }
.card { border: 1px solid #cbd5e1; border-radius: 12px; padding: 20px; }
/* Style .badge and .title below */`,
    solutionHtml: `<div class="card">
  <span class="badge">CSS3 Module</span>
  <h1 class="title">Mastering Selectors</h1>
  <p>Classes keep styles reusable and clean.</p>
</div>`,
    solutionCss: `body { font-family: system-ui, sans-serif; padding: 24px; }
.card { border: 1px solid #cbd5e1; border-radius: 12px; padding: 20px; }
.badge { background-color: #1d4ed8; color: #ffffff; padding: 4px 10px; border-radius: 6px; font-size: 12px; }
.title { font-size: 24px; margin-top: 12px; }`,
    check: {
      requiredCssPatterns: [
        { pattern: /\.badge\s*\{[^}]*background/i, hint: 'Define a background color on `.badge`.' },
        { pattern: /\.badge\s*\{[^}]*color\s*:/i, hint: 'Define a text `color` on `.badge`.' },
        { pattern: /\.title\s*\{[^}]*font-size\s*:/i, hint: 'Set `font-size` on `.title`.' },
      ],
    },
  },
  {
    id: 'css-2-box-model',
    courseId: 'css',
    order: 2,
    title: '02. The CSS Box Model & Border-Box',
    durationMinutes: 16,
    concept:
      'Every element is a box made of content, padding, border, and margin. Setting `box-sizing: border-box;` prevents padding from expanding an element beyond its declared width.',
    keySyntax: '* { box-sizing: border-box; }\n.panel { padding: 20px; margin: 16px; border: 1px solid #cbd5e1; }',
    challengePrompt:
      'Apply `box-sizing: border-box` and give `.panel` explicit `padding`, `border`, `border-radius`, and `margin`.',
    hint: 'Write `* { box-sizing: border-box; }` and configure `.panel { padding: 20px; margin: 16px 0; border: 2px solid #3b82f6; border-radius: 12px; }`.',
    starterHtml: `<div class="panel">
  <h2>Box Model Inspector</h2>
  <p>Padding pushes content inward; margin pushes neighbors away.</p>
</div>`,
    starterCss: `body { font-family: system-ui, sans-serif; background: #f8fafc; padding: 16px; }
/* Add box-sizing and .panel styles */`,
    solutionHtml: `<div class="panel">
  <h2>Box Model Inspector</h2>
  <p>Padding pushes content inward; margin pushes neighbors away.</p>
</div>`,
    solutionCss: `* { box-sizing: border-box; }
body { font-family: system-ui, sans-serif; background: #f8fafc; padding: 16px; }
.panel { background: #ffffff; padding: 20px; margin: 16px 0; border: 2px solid #2563eb; border-radius: 12px; }`,
    check: {
      requiredCssPatterns: [
        { pattern: /box-sizing\s*:\s*border-box/i, hint: 'Add `box-sizing: border-box`.' },
        { pattern: /\.panel\s*\{[^}]*padding\s*:/i, hint: 'Set `padding` inside `.panel`.' },
        { pattern: /\.panel\s*\{[^}]*border-radius\s*:/i, hint: 'Set `border-radius` inside `.panel`.' },
      ],
    },
  },
  {
    id: 'css-3-typography',
    courseId: 'css',
    order: 3,
    title: '03. Typography, Line-Height & Contrast',
    durationMinutes: 15,
    concept:
      'Readable prose balances font-size, line-height (1.5–1.7), max-width (~65ch), and strong foreground/background contrast.',
    keySyntax: '.article p { font-size: 16px; line-height: 1.65; max-width: 65ch; }',
    challengePrompt:
      'Style `.prose` with `line-height`, `max-width`, and high-contrast `color`, and give `.kicker` `letter-spacing`.',
    hint: 'Add `.prose { line-height: 1.6; max-width: 60ch; color: #1e293b; }` and `.kicker { letter-spacing: 0.06em; }`.',
    starterHtml: `<article class="prose">
  <span class="kicker">Typography Lab</span>
  <h1>Designing Readable Interfaces</h1>
  <p>Good typography guides the reader naturally through hierarchy, spacing, and crisp contrast.</p>
</article>`,
    starterCss: `body { font-family: system-ui, sans-serif; padding: 24px; }
/* Configure .prose and .kicker */`,
    solutionHtml: `<article class="prose">
  <span class="kicker">Typography Lab</span>
  <h1>Designing Readable Interfaces</h1>
  <p>Good typography guides the reader naturally through hierarchy, spacing, and crisp contrast.</p>
</article>`,
    solutionCss: `body { font-family: system-ui, sans-serif; padding: 24px; }
.prose { line-height: 1.65; max-width: 60ch; color: #0f172a; }
.kicker { font-size: 12px; font-weight: 700; letter-spacing: 0.08em; color: #2563eb; text-transform: uppercase; }`,
    check: {
      requiredCssPatterns: [
        { pattern: /\.prose\s*\{[^}]*line-height\s*:/i, hint: 'Add `line-height` to `.prose`.' },
        { pattern: /\.prose\s*\{[^}]*max-width\s*:/i, hint: 'Add `max-width` to `.prose`.' },
        { pattern: /\.kicker\s*\{[^}]*letter-spacing\s*:/i, hint: 'Add `letter-spacing` to `.kicker`.' },
      ],
    },
  },
  {
    id: 'css-4-flexbox',
    courseId: 'css',
    order: 4,
    title: '04. Flexbox Navigation & Alignment',
    durationMinutes: 18,
    concept:
      'Flexbox (`display: flex`) arranges items along a row or column. Combine `justify-content: space-between` and `align-items: center` to align navbars effortlessly.',
    keySyntax: '.navbar { display: flex; justify-content: space-between; align-items: center; gap: 16px; }',
    challengePrompt:
      'Turn `.navbar` into a Flexbox container with `display: flex`, `justify-content: space-between`, and `align-items: center`, and give `.links` a `display: flex` with `gap`.',
    hint: 'Set `display: flex; justify-content: space-between; align-items: center;` on `.navbar`.',
    starterHtml: `<header class="navbar">
  <strong>SOUL Studio</strong>
  <nav class="links">
    <a href="#html">HTML</a>
    <a href="#css">CSS</a>
    <a href="#python">Python</a>
  </nav>
</header>`,
    starterCss: `body { font-family: system-ui, sans-serif; margin: 0; }
.navbar { padding: 14px 20px; border-bottom: 1px solid #e2e8f0; }
.links a { text-decoration: none; color: #334155; font-size: 14px; }`,
    solutionHtml: `<header class="navbar">
  <strong>SOUL Studio</strong>
  <nav class="links">
    <a href="#html">HTML</a>
    <a href="#css">CSS</a>
    <a href="#python">Python</a>
  </nav>
</header>`,
    solutionCss: `body { font-family: system-ui, sans-serif; margin: 0; }
.navbar { display: flex; justify-content: space-between; align-items: center; padding: 14px 20px; border-bottom: 1px solid #e2e8f0; }
.links { display: flex; gap: 18px; }
.links a { text-decoration: none; color: #2563eb; font-size: 14px; font-weight: 600; }`,
    check: {
      requiredCssPatterns: [
        { pattern: /\.navbar\s*\{[^}]*display\s*:\s*flex/i, hint: 'Use `display: flex` on `.navbar`.' },
        { pattern: /\.navbar\s*\{[^}]*justify-content\s*:\s*space-between/i, hint: 'Add `justify-content: space-between` on `.navbar`.' },
        { pattern: /\.links\s*\{[^}]*gap\s*:/i, hint: 'Add `gap` spacing to `.links`.' },
      ],
    },
  },
  {
    id: 'css-5-grid',
    courseId: 'css',
    order: 5,
    title: '05. CSS Grid Multi-Column Layouts',
    durationMinutes: 20,
    concept:
      'CSS Grid excels at two-dimensional card grids. `grid-template-columns: repeat(auto-fit, minmax(160px, 1fr))` creates automatically wrapping responsive columns.',
    keySyntax: '.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }',
    challengePrompt:
      'Style `.grid` with `display: grid`, `grid-template-columns`, and `gap` so the 3 cards arrange cleanly side by side.',
    hint: 'Try `.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 14px; }`.',
    starterHtml: `<div class="grid">
  <div class="tile">HTML5</div>
  <div class="tile">CSS3</div>
  <div class="tile">Python</div>
</div>`,
    starterCss: `body { font-family: system-ui, sans-serif; padding: 20px; }
.tile { background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 10px; padding: 20px; font-weight: 700; text-align: center; }
/* Configure .grid below */`,
    solutionHtml: `<div class="grid">
  <div class="tile">HTML5</div>
  <div class="tile">CSS3</div>
  <div class="tile">Python</div>
</div>`,
    solutionCss: `body { font-family: system-ui, sans-serif; padding: 20px; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 16px; }
.tile { background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 10px; padding: 20px; font-weight: 700; text-align: center; }`,
    check: {
      requiredCssPatterns: [
        { pattern: /\.grid\s*\{[^}]*display\s*:\s*grid/i, hint: 'Add `display: grid` to `.grid`.' },
        { pattern: /\.grid\s*\{[^}]*grid-template-columns\s*:/i, hint: 'Define `grid-template-columns` on `.grid`.' },
        { pattern: /\.grid\s*\{[^}]*gap\s*:/i, hint: 'Add `gap` to `.grid`.' },
      ],
    },
  },
  {
    id: 'css-6-variables',
    courseId: 'css',
    order: 6,
    title: '06. CSS Custom Properties (Variables)',
    durationMinutes: 16,
    concept:
      'CSS variables declared in `:root` (like `--accent: #2563eb;`) let you maintain themes cleanly across components using `var(--accent)`.',
    keySyntax: ':root { --accent: #2563eb; }\n.cta { background: var(--accent); }',
    challengePrompt:
      'Declare `--accent` inside `:root`, and apply `var(--accent)` on `.cta`.',
    hint: 'Define `:root { --accent: #2563eb; }` at the top, then `.cta { background: var(--accent); color: #fff; }`.',
    starterHtml: `<div class="banner">
  <h2>Design Tokens with CSS Variables</h2>
  <button class="cta">Launch Lab</button>
</div>`,
    starterCss: `/* Define :root variable --accent and use var(--accent) in .cta */
body { font-family: system-ui, sans-serif; padding: 24px; }
.cta { border: none; padding: 10px 18px; border-radius: 8px; color: white; font-weight: 600; cursor: pointer; }`,
    solutionHtml: `<div class="banner">
  <h2>Design Tokens with CSS Variables</h2>
  <button class="cta">Launch Lab</button>
</div>`,
    solutionCss: `:root { --accent: #2563eb; }
body { font-family: system-ui, sans-serif; padding: 24px; }
.cta { background: var(--accent); border: none; padding: 10px 18px; border-radius: 8px; color: white; font-weight: 600; cursor: pointer; }`,
    check: {
      requiredCssPatterns: [
        { pattern: /:root\s*\{[^}]*--accent\s*:/i, hint: 'Declare `--accent` inside `:root`.' },
        { pattern: /\.cta\s*\{[^}]*var\(\s*--accent\s*\)/i, hint: 'Use `var(--accent)` inside `.cta`.' },
      ],
    },
  },
  {
    id: 'css-7-transitions',
    courseId: 'css',
    order: 7,
    title: '07. Interactive Hover States & Transitions',
    durationMinutes: 18,
    concept:
      'Smooth UI transitions animate compositor-friendly properties like `transform` and `background-color` within 150–200ms.',
    keySyntax: '.btn { transition: transform 160ms ease, background-color 160ms ease; }\n.btn:hover { transform: translateY(-2px); }',
    challengePrompt:
      'Add a `transition` on `.btn` and a `.btn:hover` rule that shifts `transform` or changes `background-color`.',
    hint: 'Add `transition: transform 0.15s ease;` to `.btn` and `.btn:hover { transform: translateY(-2px); background: #1d4ed8; }`.',
    starterHtml: `<div style="padding: 24px;">
  <button class="btn">Hover Over Me</button>
</div>`,
    starterCss: `body { font-family: system-ui, sans-serif; }
.btn {
  background: #2563eb;
  color: #ffffff;
  border: none;
  padding: 12px 22px;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
}
/* Add transition and :hover below */`,
    solutionHtml: `<div style="padding: 24px;">
  <button class="btn">Hover Over Me</button>
</div>`,
    solutionCss: `body { font-family: system-ui, sans-serif; }
.btn {
  background: #2563eb;
  color: #ffffff;
  border: none;
  padding: 12px 22px;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 160ms ease, background-color 160ms ease;
}
.btn:hover {
  transform: translateY(-2px);
  background-color: #1d4ed8;
}`,
    check: {
      requiredCssPatterns: [
        { pattern: /\.btn\s*\{[^}]*transition\s*:/i, hint: 'Add `transition` inside `.btn`.' },
        { pattern: /\.btn:hover\s*\{[^}]*(transform|background)/i, hint: 'Add a `.btn:hover` rule changing transform or background.' },
      ],
    },
  },
  {
    id: 'css-8-responsive-capstone',
    courseId: 'css',
    order: 8,
    title: '08. Capstone: Responsive Pricing & Feature Grid',
    durationMinutes: 27,
    concept:
      'Responsive design combines CSS Grid/Flexbox with `@media (max-width: ...)` queries so multi-column cards stack cleanly on phones.',
    keySyntax: '@media (max-width: 640px) { .cards { grid-template-columns: 1fr; } }',
    challengePrompt:
      'Use CSS Grid on `.cards`, style `.plan` with padding/border-radius, and include a `@media` query for mobile stacking.',
    hint: 'Add `.cards { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }` and `@media (max-width: 640px) { .cards { grid-template-columns: 1fr; } }`.',
    starterHtml: `<section class="cards">
  <div class="plan">
    <h3>Web Track</h3>
    <p>HTML5 + CSS3 Layouts</p>
  </div>
  <div class="plan">
    <h3>Python Track</h3>
    <p>Algorithms & Functions</p>
  </div>
</section>`,
    starterCss: `body { font-family: system-ui, sans-serif; padding: 20px; background: #f8fafc; }
.plan { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; }
/* Add .cards grid and @media query below */`,
    solutionHtml: `<section class="cards">
  <div class="plan">
    <h3>Web Track</h3>
    <p>HTML5 + CSS3 Layouts</p>
  </div>
  <div class="plan">
    <h3>Python Track</h3>
    <p>Algorithms & Functions</p>
  </div>
</section>`,
    solutionCss: `body { font-family: system-ui, sans-serif; padding: 20px; background: #f8fafc; }
.cards { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
.plan { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; }
@media (max-width: 640px) {
  .cards { grid-template-columns: 1fr; }
}`,
    check: {
      requiredCssPatterns: [
        { pattern: /\.cards\s*\{[^}]*display\s*:\s*grid/i, hint: 'Use `display: grid` on `.cards`.' },
        { pattern: /@media\s*\([^)]+\)\s*\{[\s\S]*grid-template-columns/i, hint: 'Include a `@media` query updating `grid-template-columns`.' },
      ],
    },
  },

  // ================= PYTHON FULL COURSE (9 MODULES) =================
  {
    id: 'py-1-variables',
    courseId: 'python',
    order: 1,
    title: '01. Variables, Types & Arithmetic',
    durationMinutes: 15,
    concept:
      'Python binds values to variable names dynamically without explicit type declarations. Standard operators include +, -, *, / (float division), // (integer division), and ** (exponent).',
    keySyntax: 'width = 12\nheight = 5\narea = width * height\nprint(area)',
    challengePrompt:
      'Create variables `length = 14` and `width = 6`, compute `area = length * width`, and `print(area)` so the output prints `84`.',
    hint: 'Write:\nlength = 14\nwidth = 6\narea = length * width\nprint(area)',
    starterPython: `# Compute rectangle area and print it
length = 14
width = 6
# Calculate area and print it below
`,
    solutionPython: `length = 14
width = 6
area = length * width
print(area)`,
    check: {
      requiredPythonPatterns: [{ pattern: /area\s*=/, hint: 'Assign the computed result to a variable named `area`.' }],
      expectedStdoutIncludes: ['84'],
    },
  },
  {
    id: 'py-2-strings',
    courseId: 'python',
    order: 2,
    title: '02. Strings, Methods & f-Strings',
    durationMinutes: 16,
    concept:
      'Python strings support formatting with f-strings (`f"Hello {name}"`) and built-in methods like `.upper()`, `.strip()`, and `.replace()`.',
    keySyntax: 'course = "python"\nprint(f"Learning {course.upper()}")',
    challengePrompt:
      'Use an f-string and `.upper()` on `topic = "python"` to print `Welcome to PYTHON`.',
    hint: 'Try: `topic = "python"` then `print(f"Welcome to {topic.upper()}")`.',
    starterPython: `topic = "python"
# Print "Welcome to PYTHON" using an f-string and .upper()
`,
    solutionPython: `topic = "python"
print(f"Welcome to {topic.upper()}")`,
    check: {
      requiredPythonPatterns: [
        { pattern: /f["']/, hint: 'Use a Python f-string (`f"..."`).' },
        { pattern: /\.upper\(\)/, hint: 'Call `.upper()` on the string variable.' },
      ],
      expectedStdoutIncludes: ['Welcome to PYTHON'],
    },
  },
  {
    id: 'py-3-conditionals',
    courseId: 'python',
    order: 3,
    title: '03. Conditionals (if / elif / else)',
    durationMinutes: 18,
    concept:
      'Python uses indentation (4 spaces) instead of braces to define blocks inside `if`, `elif`, and `else` branches.',
    keySyntax: 'score = 85\nif score >= 90:\n    print("A")\nelif score >= 75:\n    print("B")',
    challengePrompt:
      'Given `score = 82`, write an `if / elif / else` chain that prints `Distinction` for >= 90, `Merit` for >= 75, or `Pass` otherwise.',
    hint: 'Make sure lines inside `if`, `elif`, and `else` are indented by 4 spaces.',
    starterPython: `score = 82
if score >= 90:
    print("Distinction")
# Add elif and else branches below
`,
    solutionPython: `score = 82
if score >= 90:
    print("Distinction")
elif score >= 75:
    print("Merit")
else:
    print("Pass")`,
    check: {
      requiredPythonPatterns: [
        { pattern: /\belif\b/, hint: 'Include an `elif` branch.' },
        { pattern: /\belse\s*:/, hint: 'Include an `else:` fallback branch.' },
      ],
      expectedStdoutIncludes: ['Merit'],
    },
  },
  {
    id: 'py-4-for-loops',
    courseId: 'python',
    order: 4,
    title: '04. For Loops & range()',
    durationMinutes: 18,
    concept:
      '`for i in range(start, stop):` iterates from `start` up to `stop - 1`. Use loops to repeat calculations cleanly.',
    keySyntax: 'for i in range(1, 6):\n    print(i * i)',
    challengePrompt:
      'Write a `for` loop with `range(1, 6)` that prints the square (`i * i`) of numbers 1 through 5 (`1`, `4`, `9`, `16`, `25`).',
    hint: 'Write `for i in range(1, 6):` followed by `    print(i * i)`.',
    starterPython: `# Print squares of 1 to 5 using range(1, 6)
for i in range(1, 6):
    # print square here
    pass`,
    solutionPython: `for i in range(1, 6):
    print(i * i)`,
    check: {
      requiredPythonPatterns: [{ pattern: /for\s+\w+\s+in\s+range\(/, hint: 'Use a `for ... in range(...)` loop.' }],
      expectedStdoutIncludes: ['1', '4', '9', '16', '25'],
    },
  },
  {
    id: 'py-5-while-loops',
    courseId: 'python',
    order: 5,
    title: '05. While Loops & Accumulators',
    durationMinutes: 18,
    concept:
      'A `while` loop repeats as long as its condition stays `True`. Always update the loop counter inside the body so the loop terminates.',
    keySyntax: 'total = 0\nn = 1\nwhile n <= 5:\n    total += n\n    n += 1',
    challengePrompt:
      'Use a `while` loop to sum numbers 1 through 10 into `total` and `print(total)` (`55`).',
    hint: 'Start with `total = 0` and `n = 1`, loop `while n <= 10:`, add `total += n`, and increment `n += 1`.',
    starterPython: `total = 0
n = 1
# Write a while loop summing 1..10 into total
print(total)`,
    solutionPython: `total = 0
n = 1
while n <= 10:
    total += n
    n += 1
print(total)`,
    check: {
      requiredPythonPatterns: [{ pattern: /\bwhile\b/, hint: 'Use a `while` loop.' }],
      expectedStdoutIncludes: ['55'],
    },
  },
  {
    id: 'py-6-lists',
    courseId: 'python',
    order: 6,
    title: '06. Lists, Slicing & Built-ins',
    durationMinutes: 20,
    concept:
      'Python lists store ordered collections (`nums = [10, 20, 30]`). Built-in functions `len()`, `sum()`, `max()`, and `.append()` make working with sequences fast.',
    keySyntax: 'marks = [78, 84, 92]\nmarks.append(96)\nprint(sum(marks) / len(marks))',
    challengePrompt:
      'Append `95` to `marks = [80, 85, 90]`, then print the `sum(marks)` (`350`).',
    hint: 'Call `marks.append(95)` and then `print(sum(marks))`.',
    starterPython: `marks = [80, 85, 90]
# Append 95 and print sum(marks)
`,
    solutionPython: `marks = [80, 85, 90]
marks.append(95)
print(sum(marks))`,
    check: {
      requiredPythonPatterns: [{ pattern: /\.append\(/, hint: 'Use `.append()` to add 95 to `marks`.' }],
      expectedStdoutIncludes: ['350'],
    },
  },
  {
    id: 'py-7-dicts',
    courseId: 'python',
    order: 7,
    title: '07. Dictionaries & Key-Value Data',
    durationMinutes: 20,
    concept:
      'Dictionaries map keys to values (`{"name": "Aarav", "track": "Python"}`), allowing O(1) lookup by key and clean structured records.',
    keySyntax: 'student = {"name": "Aarav", "score": 92}\nstudent["grade"] = "A"\nprint(student["name"])',
    challengePrompt:
      'Create a dictionary `profile` with `"language": "Python"`, add `"level": "Pro"`, and print `f"{profile[\'language\']} - {profile[\'level\']}"`.',
    hint: 'Set `profile = {"language": "Python"}`, assign `profile["level"] = "Pro"`, and print the formatted string.',
    starterPython: `profile = {"language": "Python"}
# Add "level": "Pro" and print "Python - Pro"
`,
    solutionPython: `profile = {"language": "Python"}
profile["level"] = "Pro"
print(f"{profile['language']} - {profile['level']}")`,
    check: {
      requiredPythonPatterns: [{ pattern: /\{[^}]*["']language["']\s*:/, hint: 'Define the `profile` dictionary with `"language"`.' }],
      expectedStdoutIncludes: ['Python - Pro'],
    },
  },
  {
    id: 'py-8-functions',
    courseId: 'python',
    order: 8,
    title: '08. Functions, Parameters & Return',
    durationMinutes: 22,
    concept:
      'Define reusable functions with `def name(param):` and send results back with `return`. Functions can call themselves recursively too.',
    keySyntax: 'def celsius_to_f(c):\n    return (c * 9 / 5) + 32\nprint(celsius_to_f(25))',
    challengePrompt:
      'Define a function `factorial(n)` that returns `n!` (using a loop or recursion), then `print(factorial(5))` (`120`).',
    hint: 'Write `def factorial(n):`, return `1` if `n <= 1`, else `return n * factorial(n - 1)`.',
    starterPython: `def factorial(n):
    # Return factorial of n
    return 1

print(factorial(5))`,
    solutionPython: `def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

print(factorial(5))`,
    check: {
      requiredPythonPatterns: [
        { pattern: /def\s+factorial\s*\(/, hint: 'Define `def factorial(n):`.' },
        { pattern: /\breturn\b/, hint: 'Use `return` inside `factorial`.' },
      ],
      expectedStdoutIncludes: ['120'],
    },
  },
  {
    id: 'py-9-capstone',
    courseId: 'python',
    order: 9,
    title: '09. Capstone: Student Grade Analyzer',
    durationMinutes: 23,
    concept:
      'Combine functions, list comprehensions, loops, and formatted output into a complete data analyzer script.',
    keySyntax: 'passed = [s for s in scores if s >= 60]',
    challengePrompt:
      'Using a list comprehension or function on `scores = [55, 72, 88, 94, 41, 79]`, filter passing scores (>= 60), compute the average of passing scores, and print `Passing: 4 | Avg: 83.25`.',
    hint: 'Use `passing = [s for s in scores if s >= 60]`, then `avg = round(sum(passing) / len(passing), 2)`, and `print(f"Passing: {len(passing)} | Avg: {avg}")`.',
    starterPython: `scores = [55, 72, 88, 94, 41, 79]
# Filter scores >= 60, compute average, and print summary
`,
    solutionPython: `scores = [55, 72, 88, 94, 41, 79]
passing = [s for s in scores if s >= 60]
avg = round(sum(passing) / len(passing), 2)
print(f"Passing: {len(passing)} | Avg: {avg}")`,
    check: {
      requiredPythonPatterns: [{ pattern: /\[.+for\s+\w+\s+in\s+scores/, hint: 'Use a list comprehension over `scores`.' }],
      expectedStdoutIncludes: ['Passing: 4 | Avg: 83.25'],
    },
  },
];
