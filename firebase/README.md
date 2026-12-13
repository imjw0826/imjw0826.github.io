# Firebase rules for the graduate trackers

`firestore.rules` locks the `snuGraduateTrackers` collection: public read, owner-only write.

1. Sign in once on each tracker page (click the sync label) so the owner account exists in Firebase Auth.
2. Copy each owner's uid from Firebase console > Authentication > Users into `owners()` in `firestore.rules`.
3. Enable the Google provider in Firebase console > Authentication > Sign-in method, and make sure `imjw0826.github.io` is in Authorized domains.
4. Deploy: `cd firebase && firebase deploy --only firestore:rules --project snu-graduate-ebfdd`

Until the placeholders are replaced, the rules deny every write (fail closed).
