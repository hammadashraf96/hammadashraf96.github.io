---
name: Hammad Ashraf
description: Test and validation engineer's portfolio. "Ember": a near-black page, one orange glow behind a cut-out portrait, big grotesque type.
colors:
  night: "#0b0a0c"
  coal: "#151316"
  coal-raised: "#1d1a1e"
  line: "#2e2a2f"
  cream: "#f4efe9"
  ash: "#b9aea4"
  ember: "#ff6a13"
  ember-hi: "#ff8a3d"
  ember-deep: "#c2320f"
  wine: "#6e130f"
  trace-amber: "#ffc27a"
  trace-red: "#e2483a"
typography:
  display:
    fontFamily: "Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(4.1rem, 9vw, 9.25rem)"
    fontWeight: 700
    lineHeight: 0.86
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.6rem, 6vw, 5.5rem)"
    fontWeight: 700
    lineHeight: 0.92
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.6rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.015em"
  lead:
    fontFamily: "Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.2rem"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "0.85rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.16em"
  reading:
    fontFamily: "Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.35rem"
    fontWeight: 700
    lineHeight: 1.2
    fontFeature: "\"tnum\" 1"
rounded:
  pill: "99px"
  panel: "20px"
  field: "13px"
spacing:
  pad: "clamp(20px, 4vw, 56px)"
  max: "1408px"
components:
  button-primary:
    backgroundColor: "{colors.ember}"
    textColor: "{colors.night}"
    rounded: "{rounded.pill}"
    padding: "0 26px"
    height: "50px"
  button-primary-hover:
    backgroundColor: "{colors.ember-hi}"
    textColor: "{colors.night}"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.cream}"
    rounded: "{rounded.pill}"
    padding: "0 26px"
    height: "50px"
  tab:
    backgroundColor: "transparent"
    textColor: "{colors.ash}"
    rounded: "{rounded.pill}"
    padding: "8px 16px"
  tab-current:
    backgroundColor: "{colors.coal-raised}"
    textColor: "{colors.cream}"
  picker-selected:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.night}"
    rounded: "{rounded.pill}"
  panel:
    backgroundColor: "{colors.coal}"
    rounded: "{rounded.panel}"
---

# Ember

## Overview
A hiring manager lands on a dark page with one warm light in it: the engineer, cut out of a photo, standing in an orange glow. The type is big and tight, with one word of each headline outlined, so the page reads like a poster for a person rather than a template. Everything else stays quiet: near-black panels, thin hairlines, cream text. Orange is spent only on the glow, the primary buttons, live readings and small marks.

## Colors
- **Night** `#0b0a0c` is the page. **Coal** `#151316` holds every panel; **coal-raised** `#1d1a1e` is the current tab and hover.
- **Line** `#2e2a2f` is every border and rule.
- **Cream** `#f4efe9` is text and the selected picker; **ash** `#b9aea4` is secondary text (8.9:1 on night).
- **Ember** `#ff6a13` is the one accent: primary buttons, the scope's sine, bullets. **Ember-hi** `#ff8a3d` is hover and readings. **Wine** `#6e130f` is the outer edge of the glow.
- Scope traces: ember, **trace-amber** `#ffc27a`, cream and **trace-red** `#e2483a`.

## Typography
Barlow 400/700 for everything, self-hosted. Display and headlines are 700 with tracking near -0.04em and line-height under 0.95; the second half of each headline is outlined (`.ghost`, a 1.25–1.5px cream stroke). Barlow Condensed 700 in uppercase with wide tracking is for small labels only (spec terms, scope reading names, the platforms strip, status chips).

## Layout
- One page per tab. The header is the brand, a pill of tabs, and an orange "Get in touch" pill that leads to Contact.
- Home is one screen: the headline on the left, the portrait in its glow in the middle, a short note on the right and a platforms strip under it. On a phone they stack: headline, buttons, portrait, note.
- Inner pages open with a headline, then a picker: tabs on the left with the panel on the right on desktop, and pill tabs above the panel on a phone.
- The footer asks "Have a board that needs testing? Let's talk." beside the same orange pill.

## Elevation and depth
No shadows. Depth comes from the glow behind the portrait and from coal panels on night. The current contact pill gets a 1px orange ring.

## Components
- **Buttons:** orange pill (primary) and cream-outline pill. The header and footer pills end in a dark disc with an arrow.
- **Pickers** (pick.js): the selected tab is cream on night, the rest are outlined and ash.
- **Scope** (Skills): a coal panel with channel pills (a dot in each trace colour), a cream Run/Stop pill, the canvas, and three readings in ember-hi tabular numerals.
- **Chips:** skill and stack chips are hairline pills; status chips are ember text on a 12% ember tint.

## Motion
The shared motion layer (motion.css/js): the content slides between pages, the current-tab pill glides, headline words rise, things fade in as they scroll. Project screenshots scale up 2% on hover. Nothing moves under reduced motion.

## Do and don't
- Do keep orange to a few places on each screen.
- Do keep the portrait as a real cut-out (img/me.webp, from rembg on this machine), never a circle crop.
- Don't add stat rows with big numbers, eyebrows over headings, or glass panels.
- Don't use gradient text. The outlined word is the only type effect.
