import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const rulesContent = fs.readFileSync('firestore.rules', 'utf8');

test('firestore.rules includes default-deny safety net and rules_version 2', () => {
  assert.match(rulesContent, /rules_version\s*=\s*'2';/);
  assert.match(rulesContent, /match \/\{document=\*\*\} \{\s*allow read, write: if false;/);
});

test('firestore.rules enforces email verification and ID validation primitives', () => {
  assert.match(rulesContent, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesContent, /function isValidId\(id\)/);
  assert.match(rulesContent, /incoming\(\)\.createdAt == request\.time/);
  assert.match(rulesContent, /incoming\(\)\.updatedAt == request\.time/);
});

test('firestore.rules covers all collections declared in firebase-blueprint.json', () => {
  const blueprint = JSON.parse(fs.readFileSync('firebase-blueprint.json', 'utf8'));
  const collectionNames = Object.keys(blueprint.firestore).map((p) => p.split('/')[1]);
  for (const name of collectionNames) {
    assert.match(
      rulesContent,
      new RegExp(`match /${name}/\\{`),
      `Missing match block for collection: ${name}`
    );
  }
});

test('auditLogs strictly forbids update and delete', () => {
  assert.match(rulesContent, /match \/auditLogs\/\{logId\}[\s\S]*allow update, delete: if false;/);
});
