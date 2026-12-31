# Phinehas CMS — GitHub to Vercel deployment

This package follows the existing static-site workflow: push website files to the connected GitHub repository and let Vercel deploy automatically. It does not use Firebase Hosting or Cloud Functions and does not require a Firebase Blaze upgrade.

## Included
- Existing public website pages and CMS integration.
- CMS dashboard at `admin/cms.html`.
- Firebase Authentication email/password sign-in.
- Firestore remains the CMS database and enforces data access through the project's existing production Security Rules.
- Cloudinary media uploads.
- CMS privacy-policy editor and public `privacy-policy.html` page.

## Important
- Firebase Cloud Functions code and deployment configuration have been removed. Do not run `firebase deploy --only functions`.
- The Team Management screen records staff invitations in Firestore; it does not create Firebase Authentication accounts. Create accounts using your existing trusted Firebase Authentication process. Never store passwords in Firestore.
- The privacy-policy editor uses `privacyPolicy/current`. The existing production Firestore rules must allow the authorised admin to write this document and allow public reads of a published policy. If they do not, add only a narrow rule for this document in the Firebase Console; do not replace your existing rules wholesale.
- Dashboard sign-in uses Firebase Authentication. Firestore Security Rules remain the authority for data access. Preserve the current production rules that restrict writes to the authorised administrator UID.

## Deploy
1. Extract the ZIP into the existing repository, preserving `.git` and all project-specific Vercel configuration.
2. Review `git status` and stage only intended website/CMS files.
3. Commit and push to the repository's deployment branch (`main`, if that is the branch connected to Vercel).
4. Vercel deploys automatically.

No Firebase CLI deployment is required for the website.
