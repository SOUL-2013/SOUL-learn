# SOUL Learn Firestore Security Specification

## Data Invariants
1. **No Self-Assigned Privileged Roles**: Users registering in `/users/{userId}` may only initialize `role` as `'student'`, `'parent'`, or `'teacher'` (with `status == 'pending_approval'`). Setting `role == 'admin'` or self-activating a teacher account is strictly rejected.
2. **PII Isolation**: `/users/{userId}` and `/studentProfiles/{userId}` contain student PII and may only be read by the owner, an approved linked parent (`parentLinks/{parentUid}_{studentUid}`), or an administrator (`isAdmin()`).
3. **Immutable Ownership & Timestamps**: `uid`, `userId`, `authorUid`, and `createdAt` are immutable after creation. `createdAt` and `updatedAt` must equal `request.time`.
4. **No Blanket List Scraping**: Every `allow list` rule restricts `resource.data` against `request.auth.uid`, `isPublished == true`, or `isAdmin()`, with zero `get()` or `exists()` calls inside `allow list`.
5. **Exam Answer & Grade Integrity**: Students cannot create or update `examinations` or overwrite `descriptiveScore`/`status: 'evaluated'` on another student's submission.
6. **Audit Log Immutability**: `auditLogs` can only be created by `isAdmin()` and cannot be updated or deleted.

## Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Privilege Escalation on Signup**: `CREATE /users/u1` with `{ role: 'admin', status: 'active' }` as non-admin.
2. **Role Mutation on Update**: `UPDATE /users/u1` changing `role` from `'student'` to `'teacher'` as owner.
3. **Shadow Ghost Field**: `CREATE /notes/n1` with an extra `{ isAdminOverride: true }` field.
4. **Unverified Email Bypass**: `CREATE /notes/n1` when `request.auth.token.email_verified == false`.
5. **Cross-Student PII Read**: `GET /studentProfiles/studentB` signed in as `studentA`.
6. **Blanket User List Scraping**: `LIST /users` signed in as a non-admin student.
7. **ID Poisoning**: `CREATE /notes/invalid$id!withSpaces` failing `isValidId()`.
8. **Client Timestamp Spoofing**: `CREATE /notes/n1` with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
9. **Unauthorized Course Creation**: `CREATE /courses/c1` signed in as a `'student'`.
10. **Exam Score Tampering**: `UPDATE /submissions/s1` by student changing `status` to `'evaluated'` or `descriptiveScore` to `100`.
11. **Parent Accessing Unlinked Student**: `GET /studentProfiles/studentX` by a parent without an approved `parentLinks` document.
12. **Audit Log Deletion**: `DELETE /auditLogs/log1` even by an admin.
