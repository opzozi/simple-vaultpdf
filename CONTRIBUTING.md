# Contributing to Simple VaultPDF

Small, reproducible bug reports and focused changes are welcome. For new PDF features, changes to browser permissions, or changes to document storage, open an [issue](https://github.com/opzozi/simple-vaultpdf/issues) first to discuss the behavior and its privacy implications.

## Report a problem

Include:

- Extension version, Chromium/Chrome version and operating system.
- Whether the extension was installed from the store or loaded unpacked.
- The steps to reproduce the issue, expected outcome and actual outcome.
- The page count, approximate file size and whether the document is scanned, text-based, protected or mixed.
- If relevant, selected OCR languages, whether Force OCR was enabled, and error messages.

Do not upload confidential PDFs, credentials or sensitive OCR text to a public issue. Create a small fictional PDF that reproduces the problem if possible. For a privacy or security concern, contact the developer via the [website](https://vaultpdf.opzozidev.com/#contact) before posting technical details publicly.

## Local setup

Use Node.js 20+ (a maintained LTS release is preferred) and a recent desktop Chromium browser.

```sh
git clone https://github.com/opzozi/simple-vaultpdf.git
cd simple-vaultpdf
npm ci
npm run build
```

1. In a separate Chrome test profile, open `chrome://extensions` and enable **Developer mode**.
2. Choose **Load unpacked** and select the generated `dist/` directory.
3. Open the extension popup and start a workspace with a fictional document.
4. For interactive changes, run `npm run dev` and reload the extension when needed.
5. For a final check, run the production build again.

Do not commit `dist/`, local browser profiles, downloaded user PDFs or `node_modules/`.

## Code map

| Area | Files |
| --- | --- |
| Workspace and close warnings | [src/app](src/app/) |
| Toolbar and dialogs | [src/components](src/components/) |
| Rendering and image export | [src/features/pdf](src/features/pdf/) |
| Page selection and sorting | [src/features/editor](src/features/editor/) |
| Text extraction UI | [src/features/ocr](src/features/ocr/) |
| PDF state, rotation, merge and export | [src/lib/pdf](src/lib/pdf/) |
| Language models and storage | [src/lib/ocr](src/lib/ocr/) |
| MV3 entry points and permissions | [manifest.config.ts](manifest.config.ts) |
| Regression tests | [tests](tests/) |

Page configurations must preserve the identity of their source file and page number through reorder, removal and rotation. Keep edits in the shared history and clean up document handles when no state references them. Do not silently drop failed pages or rasterize without consent. Avoid exposing document contents, recognized text or file paths to logs or requests.

## Run checks

```sh
npm test
npm run lint
npm run build
```

The [PDF unit tests](tests/pdf.test.mjs) cover interleaved merge order, normalized rotation, selection, undo/redo and failure handling.

The [extension integration suite](tests/extension.mjs) launches a temporary Chromium profile with the production build and generates fictional PDF fixtures. It covers the actual popup/workspace, merging, malformed files, image export, OCR, language model import, saving and cancellation, viewport behavior and keyboard sorting.

```sh
npx playwright-core install chromium --no-shell
npm run test:extension
```

Alternatively, set `TEST_BROWSER` to an installed Chrome executable. For example, on Windows:

```powershell
$env:TEST_BROWSER = "C:\Program Files\Google\Chrome\Application\chrome.exe"
npm run test:extension
```

Diagnostic screenshots are written to the ignored `.cache/` directory. They should contain only fictional test data.

### Manual regression checklist

- Merge two PDFs of different page sizes, reorder them and verify the saved page order.
- Rotate pages by 90 degrees, undo/redo the change, then extract selected pages and open the result independently.
- Verify that cancelling a save keeps unsaved changes intact and that failed inputs do not cause pages to disappear.
- Compare native-text extraction with Force OCR on a scanned page; try bundled English and Hungarian and cancel a recognition run.
- Scroll a long document and verify that the reader still responds.
- Confirm that normal offline operations do not require document uploads or external requests.

## Build and package a release

Use the checked-in assets for ordinary builds. Only refresh the OCR runtime and bundled language files when intentionally changing those dependencies. This command downloads the bundled English and Hungarian models and replaces the local prepared assets:

```sh
npm run prepare:ocr
```

Regenerate icons only when the source image changes:

```sh
npm run generate-icons
```

For a release, make a clean production build and package it:

```sh
npm run build
npm test
npm run lint
npm run test:extension
npm run package:webstore
```

The packaging script produces `release/simple-vaultpdf-<version>.zip`, excluding Vite metadata. Inspect the archive and load an extracted copy before submitting it to the Chrome Web Store. Version numbers come from `package.json` and the manifest configuration. Do not ship the high-resolution icon source under `public/`.

To create current listing artwork from a synthetic report, run:

```sh
node scripts/store-capture.mjs
```

Review the generated images under `release/media/` before using them publicly.

## Submit a pull request

- Keep changes focused and explain the user-visible result.
- Reference the relevant issue and list tests that actually ran.
- Include before/after screenshots for UI changes, using fictional PDFs.
- Update the README for new features or limitations and add user-facing changes under **Unreleased** in [CHANGELOG.md](CHANGELOG.md).
- If data handling or permissions change, update [PRIVACY.md](PRIVACY.md) and review the store disclosures.
- Keep generated archives, unrelated refactors and version bumps out of routine fixes.

The project is published under the [MIT License](LICENSE).
