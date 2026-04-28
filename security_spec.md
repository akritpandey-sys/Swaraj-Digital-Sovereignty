# Security Specification: Swaraj Digital Sovereignty

## 1. Data Invariants
- **User Integrity**: A user profile must match the authenticated UID. Role must be one of ['client', 'worker', 'admin'].
- **Post Ownership**: Only the author can update their post's content. Anyone signed in can update likes/views.
- **Project Relational Guard**: Only the clientId associated with a project can update it (if not accepted). Admins can update status and assignedTo.
- **Application Security**: A worker can only apply for a job/project with their own UID. Only admins or the project owner can update application status.
- **Comment Traceability**: Every comment must have a valid postId and match the request.auth.uid.

## 2. The "Dirty Dozen" Payloads (Attacker Strategy)
1. **Identity Spoofing**: Attempt to create a user profile for a different UID.
2. **Privilege Escalation**: Attempt to update own role to 'admin'.
3. **Ghost Post**: Create a post with a userId different from current auth UID.
4. **Shadow Update**: Add an extra `isVerified: true` field to a post update.
5. **Project Hijack**: Update another user's project details.
6. **Self-Approval**: Update own application status to 'Accepted'.
7. **Recursive Cost Attack**: Send a 2MB string as a postId in a list query.
8. **PII Leak**: Attempt to list all users to scrape emails.
9. **Orphaned Record**: Create a comment for a non-existent postId.
10. **State Shortcut**: Move a project from 'Pending' to 'Completed' without 'In Progress'.
11. **Immutable Bypass**: Change the `createdAt` timestamp of a post.
12. **Denial of Wallet**: Update views count by 1,000,000 in a single write.

## 3. Test Runner
(I will implement `firestore.rules.test.ts` if needed, but for now I will focus on the rules implementation.)
