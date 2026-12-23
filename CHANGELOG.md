# Changelog

Changes follow source version commits; Chrome Web Store publication may occur later. Download packaged releases from [GitHub Releases](https://github.com/opzozi/simple-vaultpdf/releases).

## 1.3.0 - 2026-12-22

[Release](https://github.com/opzozi/simple-vaultpdf/releases/tag/v1.3.0) | [Compare with 1.2.0](https://github.com/opzozi/simple-vaultpdf/compare/ed6cb4f...v1.3.0)

### Workspace

- Redesigned the popup and the full-page PDF workspace, with separate reader and organizer views.
- Added a unified edit history for page movement, rotation, deletion and merging; undo and redo restore page order and source references.
- Added keyboard sorting and improved layouts in narrow windows.
- Added an unsaved-changes warning and kept the current workspace when a save is cancelled.
- Render reader pages on demand and release off-screen canvas resources.

### PDF export

- Reworked merging and extraction to preserve page order and normalized rotation when pages originate in different files.
- Added explicit approval before falling back to rasterized pages if direct copying fails.
- Abort a failed export instead of silently omitting unreadable pages.
- Export the current reader page as PNG or JPG.

### Text extraction and reliability

- Integrated the editable text result, page selection, recognition languages and progress/cancellation controls into the workspace.
- Prefer embedded text and use local OCR for scanned pages; Force OCR is available.
- English and Hungarian models remain included; compatible language packs can be imported, downloaded and removed locally.
- Added regression tests for merge order, rotations, selection, undo/redo, failed sources, image exports, OCR and keyboard sorting.
- Added fictional-document screenshot capture for store materials.

## 1.2.0 - 2026-09-17

[Version commit](https://github.com/opzozi/simple-vaultpdf/commit/ed6cb4f)

- Extract embedded PDF text before invoking OCR; added Force OCR and page selection.
- Added the current-page display to the reader and updated page image export.
- Reduced the bundled OCR model size using Tesseract `tessdata_fast` English and Hungarian models with the LSTM core.
- Added optional language pack management and local caching, and updated the privacy documentation.
- Simplified extension permissions and release packaging.

## 1.0.2 - 2025-12-22

[Version commit](https://github.com/opzozi/simple-vaultpdf/commit/70dcf75)

- Redesigned the extension popup.
- Added rating and support links and recommendations for other extensions.

## 1.0.1 - 2025-12-21

[Version commit](https://github.com/opzozi/simple-vaultpdf/commit/295c949)

- Corrected PDF rotation handling, including invalid rotation errors.
- Prevented duplicate save dialogs.

## 1.0.0 - 2025-12-21

[Initial source](https://github.com/opzozi/simple-vaultpdf/tree/917644a)

- Introduced the Manifest V3 local PDF workspace with reading, page organization, merging, extraction and offline recognition.
- Published the project under the MIT license.
