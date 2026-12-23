# Duty Lantern

Duty Lantern is a free, independent directory for U.S. service members, Guard and Reserve members, veterans, retirees, families, caregivers, and survivors. It brings benefits, free services, and military discounts into one searchable app.

[Open Duty Lantern](https://firegod1991.github.io/duty-lantern/)

[Download the Windows installer or Android APK](https://firegod1991.github.io/duty-lantern/download.html)

## What you can do

- Search by program, provider, or keyword. Filter by topic, audience, and resource type.
- Follow VA disability checklists for a first claim, a pre-discharge claim, a new condition or increase, and a decision review. Each step opens VA guidance.
- Compare evidence by claim type. Explore what presumptions establish, how to document a claim with missing records, and which evidence rules apply to PTSD and personal assault.
- Browse free services, free perks, ticket programs, and veteran disability resources. Provider terms explain verification, requirements, and any fees.
- Find game giveaways, military gaming groups, and adaptive recreation. Follow the fitness guide to ask your VA facility about local options or check Armed Services YMCA membership eligibility.
- Find benefit guides for all 50 states, D.C., and five U.S. territories.
- Open VA care, Vet Center, and benefits-office finders with a ZIP code. Find local USO centers, Fisher Houses, base ticket offices, parks, museums, food banks, and Meals on Wheels through their own finders.
- Search for meals, SNAP, food pantries, free financial counseling, fee-only military planners, emergency grants, community care, GI Bill programs, national cemetery burial, military pay tables, BAH rates, retirement tools, and military credit protections.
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

## Build the installers

The Windows and Android apps include a snapshot of the directory. They load the published site when connected and fall back to the snapshot if the site is unreachable. Each installed app keeps its own local bookmarks and checklist. Weekly catalog updates reach both installers through the same published app.

- **Windows:** Use Windows with the .NET Framework compiler and NSIS. Set `DUTY_LANTERN_MAKENSIS` to the path to `makensis.exe`, then run `pwsh -File scripts/build-windows.ps1`. The app uses the Microsoft Edge WebView2 Runtime. Windows may show a publisher warning for the unsigned setup file.
- **Android:** Use a JDK, Android SDK Platform 36, and Build Tools 36.0.0. Set `ANDROID_HOME`, `DUTY_LANTERN_ANDROID_KEYSTORE`, and `DUTY_LANTERN_ANDROID_PASSWORD` for the release build, then run `pwsh -File scripts/build-android.ps1`. Keep the signing keystore outside the repository and reuse it for Android releases so installs can update in place.

Release builds go to `native-build/releases/`. Upload the `.exe` and `.apk` with their SHA-256 checksums to the GitHub release. Keep the asset names stable so the downloads page works across releases.

Use a [GitHub issue](https://github.com/Firegod1991/duty-lantern/issues/new) to suggest a listing or report a change. Include the public source link and keep personal information and claim details private.
