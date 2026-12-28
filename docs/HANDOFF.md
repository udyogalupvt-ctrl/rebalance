# Go Rebalance: handoff
Last updated: 2026-12-28

**State:** client's "webside changes" document is live on gorebalance.vercel.app (commit 843511c).
Accounts: Firebase (`rebalance-9ae91`), Vercel (`udyogalu/gorebalance`) and GitHub are in the "Udyogalu" Chrome (`Profile 146`). A push to `main` deploys.

**Where things are:** programs and prices `programGroups` in `src/data/content.ts`; free call switch `discoveryCall.free` (false brings the payment step back; `StepPayment.tsx` still has a sample UPI ID, set the real one first).

**Security:** `firestore.rules` deployed 2026-12-28 (`firebase deploy --only firestore:rules --project rebalance-9ae91 --account udyogalupvt@gmail.com`). Patient data is admin-only.
**Contact details:** admin panel > Contact Details writes `siteSettings/contact`; `src/lib/siteContact.ts` applies it over `brand`.

**Next (all from the client)**
1. Launch prices confirmed or not; bowel-movement image.
2. Real email (gorebalance.com belongs to another company) and domain (gorebalance.in does not open).
