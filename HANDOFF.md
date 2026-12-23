# Duty Lantern handoff

## Goal

Build and publish a public app that helps the U.S. military community find benefits, free help, and discounts, with a working VA disability claim guide.

## Status

Published on [GitHub Pages](https://firegod1991.github.io/duty-lantern/) from `main:/docs` in the [public repository](https://github.com/Firegod1991/duty-lantern). The catalog has 401 resources, including 35 games and recreation entries, and 56 state and territory routes.

The [downloads page](https://firegod1991.github.io/duty-lantern/download.html) links to the Windows setup and signed Android APK in GitHub Releases. Both packages include an offline snapshot and use the public site for current content when online.

## Work

- The claim guide has ten evidence topics covering presumptions, missing records, lay evidence, PTSD, personal assault, and other claim paths. Each topic links to VA or the federal regulation.
- The catalog now includes LinkedIn Premium, career training, donated tickets, more admission programs, and disability-specific transportation and recreation resources.
- The Games & Recreation category links to military gaming programs, public game giveaways, veteran fitness groups, and adaptive sports. The fitness guide walks through local VA options, Armed Services YMCA eligibility, and free classes and workouts.
- Added gym membership routes through Catch A Lift and the Pikes Peak YMCA, arts and adventure programs, museum access, and wedding and cruise offers. Listings say when an offer requires a purchase, donation, or travel expenses.
- The family listings distinguish VA general caregiver support from the comprehensive caregiver stipend program and link survivors to the VA request to continue a pending claim.
- The directory points to VA’s 2027 compensation and allowance tables, Aid and Attendance evidence form, mortgage hardship options, and funding fee exemptions and refunds.
- Added VA’s announcement of the automatic 2027 cost-of-living increase and the agency’s guidance on eligibility reviews for additional GI Bill months under Rudisill and Perkins.
- Added VA’s 2027 pension and survivor rate tables, the VGLI premium holiday guidance, and free tax preparation through IRS-certified volunteers.
- Updated Heroes Sail Free to the cruise line’s new offer page and recorded the December 29 booking deadline for the temporary fare discount.
- Added official routes for VET TEC 2.0, VA Work Study and apprenticeships, local job centers, military spouse license reimbursement, SSVF and HUD-VASH housing help, and VA debt, urgent care, dental insurance, and home modifications. Added family support through EFMP, Our Military Kids, and TAPS, plus VA fraud reporting.
- Replaced the broken VA service dog benefits page with VA’s guide to the same veterinary benefit.
- Added 27 listings covering free courses, scholarships, family services, commissary coupons, Exchange shopping, verified retail and travel rates, museum admission, and military park passes in Florida, Oregon, and Utah.
- Added 24 veteran-focused listings for VA health access, claims and financial assistance, legal and employment services, state property-tax exemptions, and free travel and museum admission.
- Added SNAP, Feeding America, Meals on Wheels, 211, WIC, senior and emergency food programs, and VA food-security, dietitian, and cooking-class routes. Added free financial counseling through VBBP and NFCC, fee-only MQFP planners, FINVET, HUD housing counselors, VA fiduciary help, and emergency grants from USA Cares, the American Legion, VFW, and DAV. Added eyeglasses, in-home aide care, Home-Based Primary Care, state veterans homes, Compensated Work Therapy, Presidential Memorial Certificates, and medal replacements.
- Expanded the catalog with community care, prescriptions, medical records, the Veterans Crisis Line, long-term care, prosthetics, women’s health, Montgomery and Yellow Ribbon education benefits, CRSC/CRDP, national cemetery burial items, USERRA, Grant and Per Diem, and major nonprofit and military banking programs.
- The local finder links to eleven agency or provider searches, including food banks, Meals on Wheels, and VA national cemeteries. VA searches accept a ZIP code for care, Vet Centers, and benefits offices. The catalog includes Fisher House lodging, installation ticket offices, military pay and allowance tools, retirement guides, and consumer-credit protections.
- The GitHub Pages deploy revision identifies the app’s offline cache. Updates download in the background, and an open older version can reload when the update is ready.
- `DESIGN.md` and `.impeccable/design.json` record the interface tokens and layout.
- The link check includes the catalog, evidence citations, and location pages. Provider and agency sites may reject automated requests, so check those sources directly.

## Maintenance

Review provider terms and unusual redirects when updating listings. Run `npm test` and `npm run build` before pushing. GitHub issues are the public intake for corrections.

For native release builds, follow the README. Keep the Android signing identity outside the repository and use the same key for subsequent APKs. Publish both installers and their SHA-256 checksums together.
