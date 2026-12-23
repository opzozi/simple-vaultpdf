<p align="center">
  <img src="public/icon-128.png" width="92" height="92" alt="Simple VaultPDF icon">
</p>

<h1 align="center">Simple VaultPDF</h1>
<p align="center">A local PDF workspace for Chrome. Organize documents, extract text and export pages without uploading your files.</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/simple-vaultpdf/nefkedjebfockbphoninolplkhgpakoh"><img src="https://img.shields.io/chrome-web-store/v/nefkedjebfockbphoninolplkhgpakoh" alt="Chrome Web Store version"></a>
  <a href="https://github.com/opzozi/simple-vaultpdf/releases/tag/v1.3.0"><img src="https://img.shields.io/github/package-json/v/opzozi/simple-vaultpdf?label=source" alt="Source version"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/opzozi/simple-vaultpdf" alt="MIT license"></a>
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/simple-vaultpdf/nefkedjebfockbphoninolplkhgpakoh"><strong>Install in Chrome</strong></a> |
  <a href="https://vaultpdf.opzozidev.com/">Website</a> |
  <a href="https://github.com/opzozi/simple-vaultpdf/releases">Releases</a> |
  <a href="PRIVACY.md">Privacy</a> |
  <a href="CHANGELOG.md">Changelog</a> |
  <a href="CONTRIBUTING.md">Contributing</a>
</p>

![Simple VaultPDF 1.3.0 page organizer displaying a twelve-page fictional report](docs/images/workspace.png)

Simple VaultPDF is built for everyday paperwork: assembling a set of scanned pages, separating an attachment from a report, or recovering text from a document that cannot be copied. The installed extension works with local files, with no account, subscription or document-processing server.

## What you can do

| Task | How it works |
| --- | --- |
| Read PDFs | Open a document, zoom and scroll; the toolbar identifies the current page. |
| Merge | Drop multiple PDFs into the workspace or use **Add PDF**. |
| Organize | Switch to **Organize**, drag pages into order, rotate or delete them. |
| Split and extract | Select the pages you need, then choose **Extract to New PDF**. |
| Export an image | Save the visible page as PNG or JPG. |
| Extract text | Use embedded text when available, or recognize scanned pages with local OCR. |
| Undo and redo | Reverse page edits, including merges, before exporting. |

Version **1.3.0** is free and open source. It includes a redesigned workspace, unified page history, and a text extraction workflow with editable results.

## Install and get started

1. Install from the [Chrome Web Store](https://chromewebstore.google.com/detail/simple-vaultpdf/nefkedjebfockbphoninolplkhgpakoh).
2. Open Chrome's Extensions menu and select Simple VaultPDF. Pin it to the toolbar for quick access.
3. Choose **Open workspace** or **Extract text**.
4. Choose or drop a PDF. Use **Read** to inspect it or **Organize** to arrange its pages.
5. Save your result to a new file. Export important work before closing the editor.

The GitHub release and Chrome Web Store version are tracked independently. Store review can delay availability of a new source release.

## Common workflows

### Combine two documents

Suppose you have a scanned application and a separate supporting attachment. Drop both PDFs into the workspace, switch to **Organize**, put the pages in order, and rotate any upside-down scans. Choose **Save PDF** to produce one document.

You can also select a subset of pages and extract them as a separate PDF without discarding the other pages from your workspace.

### Read and export a page

![The reader showing a page of the fictional Northbank report](docs/images/reader.png)

The toolbar shows the current page number as you scroll. Zoom in to inspect details or use **Export image** to save that page as PNG or JPG. PNG is lossless; JPG is generally more compact. The exported image is separate from the PDF.

### Extract text from a scan

![The local OCR result dialog displaying editable text from a fictional report](docs/images/ocr.png)

1. Choose **Extract text** in the workspace.
2. Select the pages to process, then select the recognition languages.
3. Start recognition. When a usable text layer exists, the extension extracts that text rather than unnecessarily running OCR.
4. Inspect and edit the result. Copy it to the clipboard or save a TXT file.

Use **Force OCR** if a document contains an incorrect or unusable text layer. English and Hungarian are bundled. Extra compatible Tesseract models can be downloaded from within the language settings, or imported from a local file. Downloaded/imported models are managed locally. OCR accuracy depends on scan quality, layout and language; review the output before relying on it.

The result is editable text, **not** a searchable text layer inserted into the original PDF.

## Editing and saving

| Shortcut | Action |
| --- | --- |
| Ctrl/Cmd + Z | Undo a document edit |
| Ctrl/Cmd + Y or Ctrl/Cmd + Shift + Z | Redo a document edit |
| Space on a focused move handle | Begin or finish keyboard sorting |
| Arrow keys during keyboard sorting | Move the page |

Page edits affect the working copy. A warning helps prevent accidental loss of unsaved changes. Saving copies the pages to a new PDF; it does not automatically overwrite the original file.

If a PDF cannot be copied directly but its pages can be rendered, the extension asks whether to convert those pages into images. **This removes selectable text, forms and links from those pages.** Declining or a failed page aborts the export rather than silently dropping pages. Try an unprotected copy if a document cannot be opened.

## Privacy and limitations

- PDF reading, page operations, image export and recognition run on your device.
- No account is needed; no document contents or usage analytics are collected.
- The optional OCR language download fetches the requested model from the public Tesseract project via jsDelivr. No PDF is included in that request.
- Preferences and language packs are stored locally in Chrome storage / IndexedDB. See [the privacy policy](PRIVACY.md).
- Existing text editing, form filling, secure redaction and digital PDF signatures are not part of this release. The reader and page organizer do not modify individual text objects.
- Large or complex documents depend on available browser memory. Save your progress and work in smaller sections if necessary.

<details>
<summary>Chrome permissions and local processing</summary>

| Permission | Purpose |
| --- | --- |
| `storage` | Store local preferences and OCR settings. |
| `unlimitedStorage` | Support local storage of OCR models and data without the default quota. |

No broad website host permission is requested. Extension pages run bundled scripts and WebAssembly under the manifest's content security policy.

```mermaid
flowchart LR
    File[Local PDF files] --> Reader[PDF.js reader]
    Reader --> Pages[Page references and edit history]
    Pages --> Export[pdf-lib export]
    Reader --> OCR[Local text extraction and OCR]
    Export --> PDF[New PDF file]
    OCR --> TXT[Copy or save TXT]
```

</details>

## Build from source

Requirements: Node.js 20+ (a maintained LTS release is recommended), npm and desktop Chromium/Chrome. A development installation does not require a separate backend.

```sh
git clone https://github.com/opzozi/simple-vaultpdf.git
cd simple-vaultpdf
npm ci
npm run build
```

Open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked**, and select `dist/`. The source release ZIP is also available on the [1.3.0 release page](https://github.com/opzozi/simple-vaultpdf/releases/tag/v1.3.0).

For local development:

```sh
npm run dev
npm test
npm run lint
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for running browser regression tests, packaging and refreshing OCR assets.

<details>
<summary>Architecture and repository layout</summary>

Simple VaultPDF uses React, TypeScript, Vite, PDF.js, pdf-lib, Tesseract.js, Zustand and dnd-kit. The editor keeps references to source files plus page order and rotation, rather than duplicating PDF data for every edit. PDF.js renders pages near the viewport and releases canvases when they move away. pdf-lib rebuilds the document on export, loading each source file once.

| Location | Responsibility |
| --- | --- |
| [src/popup](src/popup/) | Extension toolbar popup and entry points |
| [src/app](src/app/) | Full-page workspace and unsaved changes |
| [src/components](src/components/) | Toolbar and shared dialogs |
| [src/features/pdf](src/features/pdf/) | PDF reader, file selection and page images |
| [src/features/editor](src/features/editor/) | Sortable page grid and thumbnails |
| [src/features/ocr](src/features/ocr/) | Recognition UI, cancellation and editable text |
| [src/lib/pdf](src/lib/pdf/) | Source lifecycle, page state, rotation and PDF export |
| [src/lib/ocr](src/lib/ocr/) | Local language model management and settings |
| [tests](tests/) | Unit and Chromium extension regression tests |
| [scripts](scripts/) | Packaging, asset preparation and fictional store screenshots |

</details>

## Support and contributions

- [Open an issue](https://github.com/opzozi/simple-vaultpdf/issues) for a bug or feature suggestion. Use fictional or redacted sample documents.
- [Read the contributing guide](CONTRIBUTING.md) before opening a pull request.
- [Leave an honest Chrome Web Store review](https://chromewebstore.google.com/detail/simple-vaultpdf/nefkedjebfockbphoninolplkhgpakoh) if the extension has been useful to you.
- [Support independent development](https://www.paypal.com/donate/?hosted_button_id=KSNA8YZWGMDFG) with an optional donation.

Licensed under the [MIT License](LICENSE).
