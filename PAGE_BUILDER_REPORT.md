# Page Builder Report

**Review date:** 2026-12-11

## Executive summary

The page builder is a client-side visual editor for website pages. It supports a nested element tree, reusable section templates, desktop/tablet/mobile styling, visual property controls, custom code snippets, SEO review, and page preview/save flows. Page content is stored as versioned JSON in the existing page content field; no separate builder database model is used.

## User-facing capabilities

- **Add content:** five section templates (hero, text, image, features, call to action) and widgets including containers, headings, text, images, carousels, testimonials, accordions, buttons, links, video, dividers, spacers, icons, and HTML elements.
- **Organize the page:** use the structure tree, nest children in containers or HTML elements, reorder or reparent elements, duplicate items, and remove items.
- **Edit visually:** select elements and configure content, dimensions, typography, colors, backgrounds, borders, spacing, layout, and advanced CSS properties.
- **Transform elements:** inspector controls cover rotation, 3D tilt, perspective, skew, depth, and related transforms. Main sections suppress rotation transforms in the renderer.
- **Resize and move:** selected canvas elements expose mouse-driven resize and move handles. Responsive layout edits are stored against the active viewport.
- **Responsive preview:** switch between desktop, tablet, and mobile. Element styles support desktop, tablet, mobile, and hover values.
- **Page title:** a saved “Show page title (H1)” toggle controls the page title in public and preview rendering. Existing content defaults to showing it.
- **Code:** the page-level panel displays generated HTML/CSS alongside custom HTML/CSS and JavaScript. The selected-element inspector also displays generated code and code inputs.
- **SEO and media:** page save runs SEO validation; image selection uses the website media library.

## Architecture and data flow

| Area | Responsibility |
| --- | --- |
| `src/components/dashboard/WebsitePageBuilderPage.tsx` | Builder UI, state, element operations, responsive editing, SEO, save, and local preview snapshot creation. |
| `src/lib/website-page-content.ts` | Element and section types, defaults, validation, legacy conversion, responsive CSS parsing, and content serialization. |
| `src/components/public/WebsitePageSections.tsx` | Shared element renderer, responsive/hover styles, carousel behavior, and isolated custom-code preview iframe. |
| `src/components/public/PublicWebsiteEntry.tsx` | Public website shell, page title display, and rendering of saved page content. |
| `src/components/dashboard/WebsitePagePreviewTab.tsx` | Reads the one-time local preview snapshot and renders it through the public website shell. |
| `src/app/globals.css` | Builder, canvas, and public page layout/styling. |

Page content is serialized as version 3 JSON containing the element tree, custom code, and page-title visibility. The parser also supports older section content and version 2 builder data; legacy elements are expanded for editing. The serialized content is limited to 100 KB, pages to 500 elements, child collections to 100 items, and nesting to 16 levels.

Saving validates image URLs and page SEO, then updates the existing website page through the API. “Preview page” serializes the current unsaved editor state into local storage and opens a tokenized preview route. Public website data fetching uses `cache: "no-store"`.

## Current layout behavior

- Top-level page sections render full-width; top-level container content is centered inside a 1120px maximum-width inner area.
- Default container gaps and corner rounding are removed. Canvas top-level section margins and wrapper padding are also removed.
- Explicit element styles can still set spacing, backgrounds, and borders.
- Custom HTML/CSS/JavaScript previews render in a sandboxed iframe with a restrictive Content Security Policy; they are isolated from the builder’s element tree.

## Caveats and follow-up considerations

1. **The code panel is not a full source-to-builder round trip.** Generated HTML/CSS are derived from the element model. The HTML editor can remove builder elements by their generated IDs, but arbitrary markup edits are not parsed back into element properties. For CSS, the custom-code suffix is persisted separately; edits to generated CSS are not applied as updates to each element’s style model.
2. **Custom code is isolated.** Page-level snippets render in a sandboxed iframe rather than being merged into the builder’s actual section DOM. This keeps scripts isolated, but means snippets cannot directly modify visual-builder elements.
3. **Nested visual movement is more limited than tree operations.** Drag-and-drop and the structure tree support nesting/reordering; canvas mouse move/resize applies to the selected element and stores position/size as CSS.
4. **Validation evidence:** the latest production build completed successfully. A dedicated page-builder test file was not found in the reviewed source/test search; visual behavior should still be checked in the browser across viewport sizes.

## Source files reviewed

- `src/components/dashboard/WebsitePageBuilderPage.tsx`
- `src/lib/website-page-content.ts`
- `src/components/public/WebsitePageSections.tsx`
- `src/components/public/PublicWebsiteEntry.tsx`
- `src/components/dashboard/WebsitePagePreviewTab.tsx`
- `src/app/globals.css`
- `src/app/(workspace)/websites/[websiteId]/pages/[pageId]/builder/page.tsx`
