# Page Builder Controls, Styles, and Settings

This guide describes the controls in the visual page-builder editor. It does not cover the separate Website Tools screen.

## 1. Main page controls

- **Page status** shows the current page status, such as Draft. It is an indicator, not a publish control.
- **Show page title (H1)** shows or hides the page title at the top of the rendered page. The setting is saved with the page; older pages default to showing the title.
- **Preview page** opens a preview of the current editor state, including unsaved edits.
- **Save changes** checks image URLs, runs SEO validation, then saves the page. A successful save does not itself change a draft into a published page.

## 2. Left-side builder panels

### Elements

Choose a widget to add to the page or, when adding inside a container, to that container. Widgets can also be dragged onto the canvas. Available types include:

- Container
- Heading
- Text editor
- Image
- Carousel and testimonial carousel
- Accordion
- Button
- Anchor / Link
- Video
- Divider and Spacer
- Icon
- Features
- Paragraph, Span, and general HTML element

### Library

Drag a section card, including its compact visual preview, onto the canvas to add it. When a column is selected, the section is added inside that column; dropping directly into a different column targets that column. Otherwise, dropping on an existing section inserts the new section before or after it, and dropping inside a non-column container adds it after the containing section. The **Structure** panel also provides buttons for adding templates.

- **Hero:** introductory section with a call to action.
- **Text:** heading and paragraph.
- **Image:** image with optional text.
- **Features:** a list of feature highlights.
- **Call to action:** focused closing section.

The column layout picker inserts a section with one to six blank columns of equal width, arranged side by side on Desktop and Tablet and stacked on Mobile, and selects the first column for editing. Adjust individual widths later in the selected container’s Style settings.

### Structure

The page structure tree lets you select, reorder, and nest elements. Use it when elements overlap or are hard to select on the canvas. The panel also includes section templates for quick insertion.

### Code

The page-level code editor has **HTML**, **CSS**, and **JavaScript** fields. HTML and CSS display generated builder output followed by a custom-code area; JavaScript is a custom snippet field. The generated output comes from the element model, rather than being a separate source file.

## 3. Canvas controls

- **Desktop / Tablet / Mobile** changes the canvas preview width and active responsive style set.
- **Element selection** opens that element’s settings in the right inspector.
- The subtle dotted canvas grid and selected-element boundary/size label are visual editor aids; they are not saved to the page or shown on the published website.
- **Move and resize handles** let you reposition or resize eligible selected elements with the mouse. Alignment guides appear when an edge or center snaps to the canvas or another element. The values are saved as CSS styles for the active viewport.
- **Add section** inserts a full-width, transparent section with 0px margin and 10px padding. It contains a centered, 1200px **Container** by default (or **Container fluid** when changed in its Settings). Use **Add row** on the container; every new 12-track row starts with one full-width column. Use **Add column** on a row to add columns, then select each column to set its span from 1 to 12. Rows have a 16px gap and columns stack on screens at or below 768px.
- Empty columns remain blank; their **Add inside** control appears only when the column is selected.

## 4. Inspector modes and tabs

The right inspector has two modes:

- **Settings:** opens **Content**, **Style**, and **Advanced** tabs for the selected item.
- **Code:** shows generated code and code inputs for the selected item or page.

If nothing is selected, the inspector asks you to select an element.

### Content tab: shared controls

Content fields depend on the selected element type (see the element reference below). Where available, the AI suggestion button can draft a value for that field. The editor notes that website and page context is sent to Google Gemini for these suggestions.

### Style tab: shared visual controls

The controls shown depend on the selected element. For example, text settings are hidden for elements without text, and layout controls appear for containers and general HTML elements.

#### Normal and Hover

For elements that support hover styles, choose **Normal** to edit the usual appearance or **Hover** to edit styles applied while a visitor points at the element.

#### Dimensions

- **Width** and **Height** set the element’s size.
- **Minimum width / Maximum width / Minimum height / Maximum height** constrain size where layout styling is available.
- The unit selector supports `px`, `%`, `rem`, `em`, `vw`, and `vh`; dimensions that allow intrinsic sizing can also use `auto`, `fit-content`, `max-content`, or `min-content`.
- The **Width** slider is available when width is unset or expressed as a percentage, and adjusts it from 0% to 100%.
- The canvas hint identifies the bottom-right handle as the mouse resize control.

#### Background and text color

- **Background** sets the element’s fill color. For background fills, **Solid / Transparent** switches between a color and transparency.
- **Text color** changes foreground text.
- The browser color picker is used for solid colors.

#### Typography

Shown for text-capable elements:

- **Font family:** Theme default, Arial, Georgia, System UI, Tahoma, or Verdana.
- **Font size:** sets text size with a unit.
- **Font weight:** 300, 400, 500, 600, 700, or 800.
- **Line height:** controls vertical spacing between lines.
- **Text alignment:** left, center, right, or justify.
- **Text decoration:** none, underline, strike-through, or overline.

#### Spacing

- **Margin** sets outside spacing; **Padding** sets inside spacing.
- The box model has independent top, right, bottom, and left values in pixels.
- The **Padding** slider is a quick control for padding from 0px to 64px.
- Divider and spacer elements do not show the general spacing controls.

#### Border and effects

Shown for elements that support effects:

- **Border width**, **Style** (solid, dashed, dotted), and **Color** configure the border.
- Border width ranges from 0px to 12px; **Corner radius** sets how rounded the corners are.
- **Shadow:** none, soft, or strong.
- **Transform:** none, grow, lift, or shrink. These are preset visual effects, separate from the advanced transform controls.
- **Opacity** sets transparency from fully transparent to fully opaque.

#### Layout and display

Shown for containers and general HTML elements:

- **Display:** Block, Flex, Grid, or Hidden.
- **Direction:** Horizontal or Vertical.
- **Section width:** A top-level container can use a centered fixed-width Container or a full-width Container fluid.
- **Children vertical alignment:** Start, Center, End, or Stretch.
- **Gap:** spacing between children, from 0px to 64px.
- **Grid columns:** choose one through six equal columns for regular containers. Section rows are fixed at 12 tracks; select one of their columns to choose a span from 1 to 12.
- **Horizontal alignment:** Auto, Left, Center, Right, or Stretch.
- **This element vertical alignment:** Auto, Start, Center, End, Stretch, or Baseline.
- **Overflow:** Visible, Hidden, Clip, Scroll, or Auto.

#### Position

- **Stacking order (z-index):** controls which overlapping item appears in front.
- **Position mode:** Static, Relative, Absolute, or Sticky.
- **Top / Right / Bottom / Left:** set positional offsets with a unit.
- The stacking order accepts -10000 through 10000.
- Adding an offset to a static item changes it to relative positioning.

#### Background image

**Background image URL** sets a separate image behind the selected section or element. **Choose from media** opens the website media library. Use a site-relative path or an HTTP(S) URL.

### Advanced tab

#### Transform

- **3D tilt ball:** drag the dot to adjust X/Y tilt; arrow keys adjust it too, and Shift plus an arrow makes a larger step.
- **Rotation**, **Tilt X**, **Tilt Y**, **Z-axis rotation**, **Skew X**, and **Skew Y** set angles.
- **Z-axis depth** moves the element along the 3D depth axis.
- **Perspective depth** controls the strength of the 3D perspective.
- **Corner perspective** sets the X and Y coordinates (0–100%) of each corner; this produces a polygon/clip-path shape.
- Rotation controls are disabled for the main section; select a nested item to rotate it.

#### Custom CSS and identifiers

- **Custom CSS declarations** accepts safe CSS declarations for the selected item. Do not enter selectors or scripts.
- **Hover CSS declarations** accepts declarations for the hover state.
- **Custom CSS class** sets a class name.
- **Custom HTML ID** sets an HTML `id`.
- **Tablet styles** and **Mobile styles** allow CSS declarations that override the normal styles at those screen sizes.
- CSS validation errors are shown in the inspector. Correct unsupported declarations before relying on them in the preview.

For legacy section content, Advanced also includes **Interaction** (None or Reveal on scroll) and section-level custom CSS fields.

## 5. Content controls by element

| Element | Content controls |
| --- | --- |
| **Heading** | Heading text. An empty heading is shown as an editor placeholder and omitted from the public page. |
| **Text editor** | Text body. |
| **Image** | Image URL, **Choose from media**, and image description (alt text). |
| **Features** | Heading, intro text, newline-separated feature items, and an optional background image for each feature box. |
| **Container** | Direction (Vertical or Horizontal). Regular horizontal containers also expose column count (1–6) and adjustable column widths. Section containers expose **Add row**; each special 12-track row exposes **Add column**, and its child columns expose a span selector from 1–12. Child widgets are added with **Add inside** or by dropping them into the container. |
| **Button** | Button text and destination URL. |
| **Anchor / Link** | Link text and destination URL; a site path such as `/page` or an external URL can be used. |
| **Video** | Video URL. |
| **Accordion** | Add/remove items; each item has a title and expanded content. |
| **Paragraph / Span / HTML element** | Select an allowed HTML tag and enter element text. Tags include common semantic and text elements such as `article`, `button`, `div`, `h1`–`h4`, `main`, `nav`, `p`, `section`, `span`, and `ul`. General HTML elements can contain nested elements. |
| **Icon** | Icon character or symbol and accessible description. |
| **Divider / Spacer** | No dedicated content fields; use Style and Advanced settings where available. |
| **Carousel** | Choose a 2D slider or 3D coverflow, configure autoplay and interval, then add and edit slides. Each slide has an image URL, heading, and caption. |
| **Testimonial carousel** | Section heading, autoplay settings, and testimonials with quote, name, and role/company. |

### Carousel slide and testimonial controls

- **Slide previews / Testimonials** selects which item to edit.
- **Add slide / Add testimonial** creates another item.
- **Remove** deletes the selected item. Removing a carousel slide is disabled when one slide remains; testimonials can be removed until none remain.
- Image fields accept a site-relative path or HTTP(S) URL and offer **Choose from media**.
- **Auto-play slides** enables automatic rotation. **Slide interval** offers 4, 6, 8, 10, or 12 seconds and is disabled when autoplay is off. Rotation pauses while hovered or focused and respects reduced-motion settings.

## 6. Carousel Style controls

Select the carousel in **Style**, then choose the target to configure:

- **Carousel:** styles the whole carousel using the shared Style controls.
- **Heading:** heading color, font size (12–64px), weight, and alignment.
- **Caption:** text color, font size (10–28px), weight, and alignment.
- **Heading & caption box:** width (20–100%), height (Auto or 0–240px), left/center/right position, per-side margin and padding (0–60px), transparent or solid background, background/border colors, border width (0–8px), border radius (0–40px), and shadow.
- **Navigation:** arrow icon color, button color, icon size (12–30px), and button size (30–58px).
- **Indicators:** dot color, active-dot color, and dot size (6–14px).
- **Reset carousel styles** restores the carousel’s design defaults.

## 7. Code inspector

The inspector’s **Code** mode has HTML, CSS, and JavaScript views:

- The **Generated from…** area displays generated code for the selected element or the current page.
- The custom code field lets you add page-level HTML, CSS, or JavaScript snippets. Page CSS applies to the custom HTML snippet only; use **Settings > Advanced** for safe CSS declarations on a selected element.
- The page-level Code panel combines generated and custom HTML/CSS for display. It is not a full source editor: arbitrary edits to generated markup or styles are not translated back into all builder fields. The HTML editor can remove represented builder elements; generated CSS should be changed through Style or Advanced controls.
- Custom snippets render in an isolated sandboxed preview, not as direct edits to the visual element tree.

## 8. Practical editing order

1. Add a section or widget from **Elements** or **Library**.
2. Select it on the canvas or in **Structure**.
3. Enter text, links, images, or other item content in **Content**.
4. Choose **Style** to adjust appearance; switch the canvas between desktop, tablet, and mobile as needed.
5. Use **Advanced** for transforms, custom CSS, identifiers, and responsive overrides.
6. Preview the page, then save changes.

