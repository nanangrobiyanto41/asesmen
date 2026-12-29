# Security Specification — Portal Resmi Asesmen SDN 011 Sangatta Selatan

## 1. Data Invariants
1. **Master Role Integrity**: Only the bootstrapped verified admin (`nanang.robiyanto41@admin.sd.belajar.id`) or UIDs present in `/admins/{uid}` have global Admin rights. Teachers are strictly scoped by admin-authored `/staffEmails/{emailKey}` documents with `active == true` and `email_verified == true`. No user can self-assign or escalate roles.
2. **PII & Secret Isolation**:
   - `/config/staffPins` is strictly **Admin-only** read/write.
   - `/rosterPrivate/{classId}` (homeroom teacher NIP) is separated from public `/rosters/{classId}` and readable/writable only by Admin or that class's Wali Kelas.
   - `/results/{resultId}` has **zero public read/list** access — students cannot read or list their classmates' or school's scores.
3. **Single-Write Exam Submission Integrity**:
   - A student submission document ID MUST equal `examId + '__' + studentId`.
   - The referenced `exams/{examId}` MUST exist, have `status == 'aktif'`, and match `studentClass` and `subject`.
   - `score` MUST be in `[0, 100]`, `earnedPoints <= maxPoints`, `createdAt == request.time`, `updatedAt == request.time`, and `status == 'submitted'`.
   - Duplicate student submissions fail because `allow create` denies existing IDs and `allow update` requires verified staff/admin.
4. **Immutable & Terminal State Protection**:
   - `createdAt`, `createdBy`, `id`, `examId`, `studentId`, `studentClass`, and `subject` are immutable on update.
   - Once a result reaches `status == 'reviewed'`, non-admin updates are blocked (Admin retains override).
5. **Spark Quota Protection**:
   - Document IDs restricted to `^[a-zA-Z0-9_\-]+$` (`<= 128` chars).
   - Every string, array, and map enforces bounded `.size()` checks.
   - Queries on `exams` and `results` enforce `resource.data` filtering inside rules.

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Ghost Field Injection on Result Create**: Student submits valid result plus `isAdmin: true`. → **Expected**: `PERMISSION_DENIED` (`hasOnly` check).
2. **Score Poisoning**: Student submits `score: 150` or `earnedPoints: 999` with `maxPoints: 100`. → **Expected**: `PERMISSION_DENIED` (bounds & `earnedPoints <= maxPoints`).
3. **Inactive Exam Submission**: Student submits result targeting an exam with `status: 'nonaktif'`. → **Expected**: `PERMISSION_DENIED` (`get()` exam status check).
4. **Cross-Class / Subject Spoofing**: Student submits result claiming `studentClass: '6B'` for a `5A` exam. → **Expected**: `PERMISSION_DENIED` (relational match against exam doc).
5. **Result Overwrite (Double Submit)**: Student tries to overwrite an existing `{examId}__{studentId}` result using `setDoc`. → **Expected**: `PERMISSION_DENIED` (create-only for unauthenticated students; update requires staff).
6. **Public Result Scraping**: Unauthenticated student attempts `list` or `get` on `/results`. → **Expected**: `PERMISSION_DENIED`.
7. **Unverified Admin Email Spoof**: User signs in with `nanang.robiyanto41@admin.sd.belajar.id` where `email_verified: false` and tries to write `/config/staffPins`. → **Expected**: `PERMISSION_DENIED`.
8. **Self-Assigned Teacher Role**: Non-admin authenticated user creates `/staffEmails/evil_gmail_com` with `role: 'admin'`. → **Expected**: `PERMISSION_DENIED`.
9. **Teacher PIN Theft**: Wali Kelas (`guru_kelas`) tries to read `/config/staffPins` or `/rosterPrivate/6B` (assigned to `3A`). → **Expected**: `PERMISSION_DENIED`.
10. **Cross-Scope Exam Edit**: Wali Kelas `3A` tries to update or delete an exam belonging to `6A`. → **Expected**: `PERMISSION_DENIED`.
11. **Timestamp Forgery**: Staff creates exam with `createdAt: Timestamp(2020-01-01)` instead of `serverTimestamp()`. → **Expected**: `PERMISSION_DENIED` (`== request.time`).
12. **Resource Poisoning / Invalid ID**: Attacker creates `/exams/` with 300-character ID or invalid characters (`../bad$id`) or `duration: 99999`. → **Expected**: `PERMISSION_DENIED`.

## 3. Known Architectural Trade-off (Spark Plan)
- Because the Firebase **Spark** plan does not include server-side Cloud Functions, elementary student exam grading runs client-side in the browser and active exams must be readable by students. For high-stakes national exams requiring hidden answer keys or server-verified scoring, upgrading to Blaze + Cloud Functions (or separate `examKeys` verification endpoint) is recommended.
