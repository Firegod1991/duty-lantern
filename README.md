# Duty Lantern

Duty Lantern is a free, independent directory for U.S. service members, Guard and Reserve members, veterans, retirees, families, caregivers, and survivors. It brings benefits, free services, and military discounts into one searchable app.

[Open Duty Lantern](https://firegod1991.github.io/duty-lantern/)

## What you can do

- Search by program, provider, or keyword. Filter by topic, audience, and resource type.
- Follow VA disability checklists for a first claim, a pre-discharge claim, a new condition or increase, and a decision review. Each step opens VA guidance.
- Compare evidence by claim type. Explore what presumptions establish, how to document a claim with missing records, and which evidence rules apply to PTSD and personal assault.
- Browse free services, free perks, ticket programs, and veteran disability resources. Provider terms explain verification, requirements, and any fees.
- Find benefit guides for all 50 states, D.C., and five U.S. territories.
- Bookmark resources, save checklist progress, and install the app using your browser. The directory and checklists work offline after the first successful load. Provider sites require a connection.

Audience filters help you browse. Agencies and providers determine eligibility, terms, and deadlines. Duty Lantern is independent of the VA, the Department of Defense, and the listed providers. Search terms, bookmarks, and checkmarks stay in your browser. The app has no accounts or analytics scripts. Provider websites handle any applications, verification, or purchases.

## Run locally

Use Node.js 22 or newer. The app has no package dependencies.

```sh
npm run dev
npm test
npm run build
```

Open `http://127.0.0.1:4173/` for the development server. Run `npm run preview` to serve the production build after `npm run build`.

## Update the directory

- Add or update listings in `docs/catalog.js`. Keep existing IDs stable for bookmarks. Link directly to the agency, program, or provider and summarize any eligibility, verification, fees, or expiration terms.
- Use [MyArmyBenefits](https://myarmybenefits.us.army.mil/Benefit-Library/State/Territory-Benefits) to check state and territory routes in `docs/states.js`.
- Update the evidence guide in `docs/evidence.js`. Link to the current VA page or federal regulation for every topic.
- After reviewing the catalog, update the source review date in `docs/catalog.js` and its HTML fallback. The local build derives a cache version from the files. GitHub Pages uses the published Git revision.
- Run `npm test` for catalog, search, and offline file checks. Run `npm run check:links` to request every source URL. Review redirects and automation blocks in a browser.

GitHub Pages publishes `main:/docs` automatically after a push. Run the tests and local build before pushing. Duty Lantern downloads the updated app in the background. When the previous version is still open, the app offers a reload. Bookmarks and checklist progress stay in browser storage across builds.

Use a [GitHub issue](https://github.com/Firegod1991/duty-lantern/issues/new) to suggest a listing or report a change. Include the public source link and keep personal information and claim details private.
