# Go Rebalance: handoff
Last updated: 2026-12-28

**State:** client's "webside changes" document is live on gorebalance.vercel.app (commit 843511c).
Accounts: Firebase (`rebalance-9ae91`), Vercel (`udyogalu/gorebalance`) and GitHub are in the "Udyogalu" Chrome (`Profile 146`). A push to `main` deploys.

**Where things are:** programs and prices `programGroups` in `src/data/content.ts`; free call switch `discoveryCall.free` (false brings the payment step back; `StepPayment.tsx` still has a sample UPI ID, set the real one first).

**Next**
1. URGENT: `firestore.rules` is not deployed; patient collections answer to anyone. Needs the owner's yes, then test form, tracking and admin login.
2. Admin-editable phone and address (after the rules).
3. From the client: launch prices confirmed or not, bowel-movement image, real email (gorebalance.com belongs to another company), domain (gorebalance.in does not open; `messageTemplates.ts` still links to it).
