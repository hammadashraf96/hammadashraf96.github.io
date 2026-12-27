---
name: Hammad Ashraf
description: Test and validation engineer's portfolio, printed as a retro mission poster: cream stock, navy ink, one red sun, halftone.
colors:
  paper: "#ece2cc"
  paper-panel: "#e4d8bf"
  paper-raised: "#dccfb2"
  line: "#c9bc9b"
  ink: "#1a2240"
  ink-soft: "#4a5070"
  sun: "#e0451d"
  red: "#b8320d"
  red-hover: "#a82e0c"
  trace-ochre: "#c98a1a"
  trace-blue: "#5a6aa8"
typography:
  display:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(4.5rem, 9.6vw, 10rem)"
    fontWeight: 700
    lineHeight: 0.86
    letterSpacing: "0.005em"
  headline:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(3rem, 7vw, 6.5rem)"
    fontWeight: 700
    lineHeight: 0.88
  title:
    fontFamily: "Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.6rem"
    fontWeight: 700
    lineHeight: 1.1
  body:
    fontFamily: "Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 700
    lineHeight: 1.35
    letterSpacing: "0.14em"
rounded:
  pill: "99px"
  panel: "20px"
components:
  button-primary:
    backgroundColor: "{colors.red}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    height: "50px"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    height: "50px"
  tab-current:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  panel:
    backgroundColor: "{colors.paper-panel}"
    rounded: "{rounded.panel}"
---

# Mission poster

## Overview
The site reads as a retro space-agency poster for one engineer. The paper is cream stock with a faint halftone screen. Type is navy ink in tall condensed capitals, and one line of each headline is printed in red. On Home, the engineer is cropped waist-up and printed in navy halftone over a big red sun, with a dashed stamp in the corner and a navy band of platforms under him.

## Colors
- **Paper** `#ece2cc` is the page; **paper-panel** `#e4d8bf` holds panels; **paper-raised** `#dccfb2` is hover.
- **Ink** `#1a2240` is text, the current tab and the band (12:1 on paper). **Ink-soft** `#4a5070` is secondary text (6.1:1).
- **Sun** `#e0451d` is the circle and large red type only (3.2:1, large text only). **Red** `#b8320d` is buttons and small red text (4.7:1 with paper).
- Scope traces: sun, ochre `#c98a1a`, ink, blue `#5a6aa8`.

## Typography
Barlow Condensed 700 in capitals is used for display, headlines, the stamp and the band. Barlow 400/700 is used for reading text, buttons and tabs. The `.ghost` line of a headline is set in sun red.

## Layout
- One page per tab. The header is the brand, a pill of tabs (the current one in solid ink) and a red "Get in touch" pill.
- Home: the headline and lead on the left, the portrait and sun in the middle, the stamp at top right, the platforms band below. On a phone, the stamp sits at the top right above the headline, and the portrait follows the buttons.
- The portrait is img/me.webp: the rembg cut-out, treated as a navy two-ink halftone and cropped at the waist.

## Components
- **Buttons:** a red pill and an ink-outline pill. The header and footer pills end in a cream disc with a red arrow.
- **Pickers:** the selected tab is solid ink with paper text.
- **Stamp:** a 2px dashed ink box holding a red condensed figure and label lines.
- **Band:** an ink strip with spaced condensed capitals; the first item is in light red.

## Motion
This is the shared motion layer: content slides between pages and the current-tab pill glides. Nothing moves under reduced motion.

## Do and don't
- Do keep red to the sun, one headline line, buttons and small marks.
- Don't use the sun-red text colour below 24px. Use red there instead.
- Don't add glows, gradients or shadows. This is flat print.
