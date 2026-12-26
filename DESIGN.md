---
name: Hammad Ashraf
description: Test and validation engineer's portfolio, drawn as an engineering drawing set printed in diazo blue.
colors:
  diazo-blue: "#2b3a8c"
  diazo-deep: "#1c2030"
  diazo-mid: "#4a5699"
  diazo-tint: "#c9cde3"
  diazo-wash: "#d9dce4"
  red-pencil: "#b52d25"
  sheet: "#e7e8df"
  desk: "#b8bdb1"
  trace-pale: "#8a92c8"
  trace-mid: "#5f6ab3"
typography:
  display:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(3.5rem, 6.4vw, 6rem)"
    fontWeight: 700
    lineHeight: 0.88
    letterSpacing: "-0.005em"
  headline:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(2.5rem, 4.4vw, 4.25rem)"
    fontWeight: 700
    lineHeight: 0.92
    letterSpacing: "0.01em"
  title:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(1.625rem, 2vw, 2.125rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.01em"
  lead:
    fontFamily: "Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.16em"
  cell-label:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: "0.16em"
  reading:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.1
    fontFeature: "\"tnum\" 1"
rounded:
  none: "0"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "40px"
  2xl: "64px"
  frame: "12px"
  margin: "24px"
  gutter: "40px"
components:
  button-primary:
    backgroundColor: "{colors.diazo-blue}"
    textColor: "{colors.sheet}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 24px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.diazo-deep}"
    textColor: "{colors.sheet}"
  button-ruled:
    backgroundColor: "transparent"
    textColor: "{colors.diazo-blue}"
    rounded: "{rounded.none}"
    padding: "0 24px"
    height: "48px"
  button-ruled-hover:
    backgroundColor: "{colors.diazo-wash}"
    textColor: "{colors.red-pencil}"
  title-block-cta:
    backgroundColor: "{colors.diazo-blue}"
    textColor: "{colors.sheet}"
    rounded: "{rounded.none}"
  title-block-cta-hover:
    backgroundColor: "{colors.red-pencil}"
    textColor: "{colors.sheet}"
  sheet-tab:
    backgroundColor: "transparent"
    textColor: "{colors.diazo-blue}"
    padding: "6px 20px"
    height: "56px"
  sheet-tab-active:
    textColor: "{colors.red-pencil}"
  picker-row:
    backgroundColor: "transparent"
    textColor: "{colors.diazo-blue}"
    padding: "8px 16px"
    height: "48px"
  picker-row-selected:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.red-pencil}"
  scope-reading:
    textColor: "{colors.red-pencil}"
    typography: "{typography.reading}"
    padding: "8px 14px"
  form-input:
    backgroundColor: "transparent"
    textColor: "{colors.diazo-deep}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "10px 2px"
    height: "48px"
---

# Design System: Hammad Ashraf

## Overview

**Creative North Star: "The Diazo Drawing Set"**

Every page is one sheet of an engineering drawing set, printed as a diazo whiteprint, and the visitor reads it the way an engineer reads a print: title block first, then the detail views. The sheet sits on a grey desk inside a heavy border and an inner hairline, with zone numbers across the top margin and zone letters down the side. Everything on the sheet is drawn in one blue ink at full strength or as a tint; the only second ink is red pencil, the checker's markup, which marks what is live, chosen or under the pointer.

The site refuses the developer-portfolio default: no dark hero, no gradient, no card grid, nothing lifted off the page. Structure comes from ruled lines and cells, the way a print holds a title block, a revision table and a parts schedule. The home page's working oscilloscope is drawn as Detail A, with its readings in a ruled table and red-pencil dimension lines measuring the traces.

**Key Characteristics:**
- Two inks on a pale sheet: diazo blue for everything printed, red pencil for markup only.
- Hairline rules and ruled cells do all the structural work; no radii, no elevation.
- Condensed uppercase drafting lettering for names, tabs, labels and readings over a plain Barlow body.
- Drawing-set furniture as navigation and content: sheet index tabs (SH 1 to SH 6), title block, revision table, spec schedule, detail callouts.

## Colors

One diazo blue printed at five densities on a toned drafting-paper sheet, with a single red pencil reserved for markup.

### Primary
- **Diazo Blue** (#2b3a8c): the print ink. Hairlines, borders, links, tab and button text, zone numbers, the filled primary action cell.
- **Diazo Deep** (#1c2030): body text and headings, and the hover fill of the primary button.
- **Diazo Mid** (#4a5699): secondary text: title-block cell labels, captions, sheet numbers in the tabs, placeholders, status text.
- **Diazo Tint** (#c9cde3): the light rule between rows inside a schedule, list or table.
- **Diazo Wash** (#d9dce4): hover ground on tabs, ruled buttons and picker rows. Never a resting fill.

### Secondary
- **Red Pencil** (#b52d25): markup only. Live scope readings and dimension lines, the current sheet tab and its underline marker, the selected picker row, the active filter, focus rings, invalid fields, error status, hover text on ruled controls. The direction contract named #c8342b; the build darkened it to #b52d25, and the build is the record.

### Neutral
- **Sheet** (#e7e8df): the printed sheet, body background, and text on filled blue cells.
- **Desk** (#b8bdb1): the surface the sheet lies on, visible in the frame around the border; also the browser theme colour.

### Scope traces
- **Trace Pale** (#8a92c8) and **Trace Mid** (#5f6ab3): the CAN bus and Voice channels on the oscilloscope, beside Diazo Blue (Sine) and Diazo Deep (Ring-down). Trace colours only; never text.

### Named Rules
**The Two-Ink Rule.** Everything printed is a density of diazo blue; red pencil is the only other ink, and it appears only where something is live, chosen, focused or wrong. A red element that is merely decorative is a defect.

**The Wash Is A Hover Rule.** Diazo Wash appears under the pointer and nowhere at rest. Solid Diazo Blue fills are reserved for the one primary action in a view (the title-block Contact cell, the primary button, the skip link).

## Typography

**Lettering Font:** Barlow Condensed (fallback Arial Narrow, sans-serif), weights 400 and 700, self-hosted. Condensed uppercase drafting lettering for every name, heading, tab, label, button and reading.
**Body Font:** Barlow (fallback ui-sans-serif, system-ui, sans-serif), weights 400 and 700, self-hosted. Plain sentence-case prose for notes, leads and descriptions.

### Hierarchy
- **Display** (700, clamp(3.5rem, 6.4vw, 6rem), line-height 0.88, uppercase): the name on the home sheet only.
- **Headline** (700, clamp(2.5rem, 4.4vw, 4.25rem), line-height 0.92, max 18ch, uppercase): the title of each inner sheet.
- **Title** (700, clamp(1.625rem, 2vw, 2.125rem), line-height 1, uppercase): a project, job or channel name inside a sheet.
- **Lead** (Barlow 400, 1.1875rem, line-height 1.5, max 58ch): the sentence under a sheet title, and the General Notes list.
- **Body** (Barlow 400, 1.0625rem, line-height 1.55, max 62 to 72ch): all running text.
- **Label** (700, 0.8125rem, tracking 0.16em, uppercase, Diazo Blue): the name of a drawing-set block such as General Notes or Revisions.
- **Cell Label** (400, 0.6875rem, tracking 0.16em, uppercase, Diazo Mid): the small field name at the top of a title-block cell, a scope reading, a spec row or a table header.
- **Reading** (700, 1.375rem, tabular figures, Red Pencil): a live measurement.

### Named Rules
**The Lettering Rule.** Anything that names, labels or measures is set in Barlow Condensed uppercase; anything that explains is set in Barlow sentence case. Tracking widens as size drops (0.01em on headings, 0.08 to 0.12em on tabs and buttons, 0.16em on labels).

## Layout

The sheet is the viewport: the body sits 12px inside the desk (`--frame`), with a 2px Diazo Blue border and an inner 1px hairline 24px in (`--margin`). Zone numbers 8 to 1 run across the top margin and zone letters D to A down the side; both hide below 47rem. Content sits in a container of max 1360px with 40px gutters (24px below 60rem, 14px below 47rem).

The sheet head runs the full width under the inner border: the name at left, the sheet index tabs at right, joined to the border by a hairline. Every sheet ends with the title block, right-aligned at max 680px on desktop and full width below 60rem. Two-column sheets use 5fr/7fr (home, contact) or 7fr/5fr (about); pickers use 4fr/8fr above 60rem and stack below it.

Spacing steps are 8, 12, 16, 24, 40 and 64px. Sections open 40px below the sheet head; blocks inside a section sit 24px apart.

Breakpoints: 60rem (two columns stack, title block goes full width) and 47rem (phone: tabs become a 3-by-2 grid, zones hide, the frame tightens to 6px and the margin to 14px).

## Elevation & Depth

The print is flat. There are no drop shadows and no layering; depth is the desk under the sheet and nothing else. The only `box-shadow` values in the build are inset or 1px strokes that thicken a rule to mark state:

**Shadow Vocabulary**
- `inset 0 0 0 2px #b52d25`: the selected picker row, drawn as a red-pencil box.
- `inset 0 -3px #b52d25`: the active project filter, underlined in red pencil.
- `inset 0 -4px var(--c)`: a scope channel that is on, underlined in its trace colour.
- `0 1px 0 #b52d25`: a focused or invalid form field, its bottom rule doubled in red pencil.

**The Flat Print Rule.** Nothing casts a shadow. A `box-shadow` is allowed only as a rule stroke (inset or 1px, no blur) that marks state.

## Shapes

Every corner is square (radius 0, set as `--radius-card: 0` and on form fields). Form comes from rules: a 1px Diazo Blue hairline for borders and cell walls, a 1px Diazo Tint rule between rows inside a schedule. Adjacent ruled controls overlap their borders by -1px so a row of tabs or pickers reads as one ruled schedule, not a set of separate boxes. Screenshots sit inside a hairline frame, printed in blue (greyscale, screen-blended over Diazo Blue) and shown in true colour on hover or focus.

## Components

### Buttons
Ruled cells; the primary one is filled with the ink.
- **Primary** (`.btn--primary`): Diazo Blue fill, Sheet text, Barlow Condensed 700 1rem, tracking 0.1em, uppercase, 48px high, 0 24px padding, square. Hover: Diazo Deep fill. Press: scales to 0.97 (shared motion layer).
- **Ruled** (`.btn`): transparent, 1px Diazo Blue border, Diazo Blue text. Hover: Diazo Wash ground, Red Pencil text. Disabled: 0.55 opacity.
- **Copy** (`.copy-btn`): a 32px ruled cell beside an address, 0.8125rem lettering.

### Navigation: Sheet Index
The tabs are the sheet index, joined to the border. Each tab is a ruled cell at least 56px high holding a small "SH n" sheet number (0.6875rem, Diazo Mid) over the page name (Barlow Condensed 700 1rem, tracking 0.08em, Diazo Blue). Hover: Diazo Wash, Red Pencil text. Current page (`aria-current="page"`): Red Pencil text and number, with a 2px red marker that glides between tabs on page change. On phones the tabs become a 3-by-2 grid.

### Title Block
Every sheet ends with it: a three-column ruled grid (1.3fr 1fr 0.8fr) of cells, each with a Cell Label over its value. Cells: Drawn by (the name, spanning two columns, 1.625rem lettering), Sheet (n of 6), Title, Current employer, Rev, Date, Scale, and a Notes row across the full width. The Contact action is a filled Diazo Blue cell inside the grid; hover turns it Red Pencil.

### Pickers
Choices are a ruled schedule (`[data-pick]`, `.pick-tabs`): 48px rows (54px in the side layout), Barlow Condensed 700 1rem, borders overlapped into one ruled column or row. Hover: Diazo Wash. Selected: a 2px inset Red Pencil box and Red Pencil text. Focus ring is pulled 5px inside the cell.

### Revision Table
Experience is a revision table: a header row (Rev, Date, Role, Company in Cell Label type) above picker rows split into four columns by Diazo Tint rules. Older revisions print faded (Diazo Blue at 55% over the sheet); the current revision is full ink. The home sheet carries a small revision block (Rev, Date, Description) in a fully ruled table.

### Spec Schedule
Facts on the About sheet are a two-column ruled schedule: a 7.5rem Cell Label column, a hairline wall, then the value; rows divided by Diazo Tint.

### Inputs
Fields are drawn as a line to write on: no box, a 1px Diazo Blue bottom rule, 48px high, Barlow body type. The message field is a full ruled box. Labels above in Label type. Focus or invalid: the rule turns Red Pencil and doubles to 2px. The form sits in a hairline frame with 40px padding.

### Signature: Detail A, the Live Scope
The oscilloscope is a detail view: a hairline frame, a top strip of channel buttons separated by Diazo Tint rules (an "on" channel is underlined 4px in its trace colour; an "off" channel is struck through in Red Pencil) and a Run/Stop cell at the right. Below the canvas, a three-cell ruled table of readings: Cell Label names, Red Pencil Reading values. On the canvas, red-pencil dimension lines with extension lines and arrowheads measure the period and peak-to-peak of each trace, their text knocked out of the traces. Captioned "Detail A" in Label type.

### Detail Callout
A figure caption opens with the detail's name ("Detail A") in Barlow Condensed 700, tracking 0.14em, Diazo Blue, followed by a plain Diazo Mid sentence.

## Do's and Don'ts

### Do:
- **Do** draw every new block as drawing-set furniture: a ruled schedule, a table with Cell Label headers, a detail view with a "Detail" caption, or a title-block cell.
- **Do** use 1px Diazo Blue (#2b3a8c) hairlines for walls and 1px Diazo Tint (#c9cde3) for rows inside them.
- **Do** keep Red Pencil (#b52d25) for live readings, the current or selected state, focus, errors and hover text.
- **Do** set names, labels, tabs and numbers in Barlow Condensed uppercase with tabular figures for measurements, and prose in Barlow sentence case.
- **Do** end every sheet with the title block and its filled Contact cell.
- **Do** overlap adjacent ruled controls by -1px so they read as one schedule.

### Don't:
- **Don't** round a corner or add a drop shadow; a `box-shadow` may only be an inset or 1px state stroke with no blur.
- **Don't** add a third ink, a gradient, or a dark section; the print is two inks on one sheet.
- **Don't** fill a cell with Diazo Blue unless it is the one primary action, and don't leave Diazo Wash (#d9dce4) as a resting background.
- **Don't** use red pencil as decoration or for a heading.
- **Don't** put a small uppercase label above a heading as a kicker; a Label names a drawing block (General Notes, Revisions), it does not introduce a headline.
- **Don't** arrange projects as a card grid; they are picked from a ruled schedule.
