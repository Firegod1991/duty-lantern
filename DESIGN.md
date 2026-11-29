---
name: Duty Lantern
description: A trail-map interface for finding military benefits, support, and savings.
colors:
  forest: "#182d29"
  forest-deep: "#142520"
  amber: "#ffcf75"
  amber-hover: "#f5b94c"
  accent: "#285847"
  paper: "#f7f5ed"
  white: "#fffdf7"
  ink: "#172d28"
  muted: "#4b6157"
  line: "#d5d9cd"
  light: "#f9f4e8"
  on-forest: "#c9d8ca"
  control-border: "#73897b"
  saved-surface: "#e4ebdf"
  category-active: "#eaece0"
typography:
  display:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "clamp(3.45rem, 6.7vw, 6rem)"
    fontWeight: 650
    lineHeight: 0.96
    letterSpacing: "-.038em"
  headline:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "clamp(2.3rem, 4.2vw, 3.3rem)"
    fontWeight: 650
    lineHeight: 1.05
    letterSpacing: "-.031em"
  title:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "clamp(1.36rem, 3vw, 1.65rem)"
    fontWeight: 650
    lineHeight: 1.16
    letterSpacing: "-.017em"
  body:
    fontFamily: "'DM Sans', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "'DM Sans', system-ui, sans-serif"
    fontSize: ".9rem"
    fontWeight: 750
    lineHeight: 1.55
rounded:
  icon-and-shortcut: "5px"
  field-and-primary: "6px"
  outline-button: "7px"
  search-shell: "8px"
  panel: "12px"
spacing:
  compact: "8px"
  mobile-gutter: "16px"
  tablet-gutter: "22px"
  section-gap: "24px"
  desktop-gutter: "36px"
components:
  button-primary:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field-and-primary}"
    padding: "10px 15px"
  button-primary-hover:
    backgroundColor: "{colors.amber-hover}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.outline-button}"
    padding: "9px 13px"
  button-secondary-hover:
    backgroundColor: "{colors.saved-surface}"
  navigation:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
  shortcut-link:
    backgroundColor: "transparent"
    textColor: "{colors.light}"
    rounded: "{rounded.icon-and-shortcut}"
    padding: "6px 11px"
  search-field:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field-and-primary}"
    padding: "0 11px"
  category-cell:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    padding: "18px 16px"
  category-cell-selected:
    backgroundColor: "{colors.category-active}"
  resource-row:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    padding: "21px 0 23px"
  bookmark-button:
    backgroundColor: "transparent"
    textColor: "{colors.accent}"
    rounded: "{rounded.icon-and-shortcut}"
  bookmark-button-selected:
    backgroundColor: "{colors.saved-surface}"
  claim-panel:
    backgroundColor: "{colors.forest-deep}"
    textColor: "{colors.light}"
    rounded: "{rounded.panel}"
    padding: "clamp(17px, 4vw, 28px)"
  state-select:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field-and-primary}"
    padding: "8px 28px 8px 12px"
---

# Design System: Duty Lantern

## Overview

**Creative North Star: "Trail map"**

Contour lines, a dotted route, and an amber waypoint set the scene in the evergreen hero. The map fades toward the search and grows quieter on narrow screens. The cream index below uses rules and clear headings to make topics and resources easy to scan.

The claim guide brings the evergreen surface back around a practical checklist. Use the same field, link, and focus treatments across the directory and the guide so the next action is easy to recognize.

**Key Characteristics:**

- Evergreen contours and amber waypoints frame the first search.
- Cream paper and thin dividers organize categories and resources.
- Large serif headings and legible sans-serif controls establish hierarchy.

## Colors

### Primary

- **Evergreen** grounds the hero and claim guide. **Deep evergreen** marks the inset checklist panel.
- **Waypoint amber** marks the hero emphasis, route, primary actions, and the checklist’s progress and source links.

### Secondary

- **Pine green** identifies actionable links and category icons on paper. Sage-tinted fills show selected categories and saved controls.

### Neutral

- **Cream paper** sits behind the navigation, topic index, directory, and state picker. **Warm white** distinguishes fields and the install dialog.
- **Near-black green** carries body copy. **Muted green** carries headings’ supporting copy, source metadata, and eligibility details. **Pale sage** divides the grid and list. The darker field border defines inputs and selects.
- **Warm cream** carries headings on evergreen. **Light sage** carries supporting copy there.

**The Waypoint Rule.** Reserve amber for the destination, the primary action, and progress cues.

## Typography

- **Fraunces** uses a compact, heavy setting for the opening line, section headings, and resource titles. Use its italic face for the amber emphasis in the hero.
- **DM Sans** carries descriptions, navigation, labels, and buttons. Use bold sans for action text, category titles, and resource type. Keep metadata smaller and readable. Counts use tabular numerals where alignment matters.
- Resource descriptions run up to `70ch`. Section introductions run up to `64ch` and shorten against the dark background.

## Layout

- Content sits within a centered `1160px` maximum column. The full-width evergreen bands frame that same column. The sticky header places the brand, destinations, and Saved control in one row on wide screens.
- The category grid moves from four columns to two at `880px`. Vertical and horizontal rules connect the cells. Directory filters collapse from four columns to two at the same breakpoint.
- At `620px`, the header navigation gets its own row. Keyword and resource-type filters span the width. Resource actions move under the description. The claim guide and state picker stack in reading order.
- On the hero, keep the search and short explanation to the left of the contour map. At narrow widths the map recedes, the search stays full-width within the page gutters, and the shortcuts wrap.

## Elevation & Depth

The contrast between cream paper, evergreen bands, and the deeper checklist panel establishes depth. Borders and tinted selection states define the index and controls. The transparent grid, contour strokes, and dotted route give only the hero the depth of a map.

## Shapes

Use thin rules and square corners for index cells and results. Small corner radii distinguish fields, buttons, and shortcut links. The checklist and dialog have the larger panel radius. Rounded counters, the progress track, and the map waypoint emphasize small pieces of state.

## Components

- **Actions and shortcuts** use an amber fill for the search submit and state destination. Outlined buttons handle saved resources and loading more results. Hero shortcuts are outlined links with amber line icons. Keep the visible keyboard focus outline green on paper and amber on evergreen.
- **Fields and navigation** pair labeled controls with the topic, audience, and resource-type filters. Keep native select behavior and a single icon in search fields. The header’s Saved control uses a pressed state and a separate numeric count.
- **Topic cells and resource rows** start with a compact category icon or source line and put the main label near the top. Resource rows lead with type and provider, then title, description, and eligibility. Put source and bookmark controls together. A saved bookmark fills its icon as well as tinting the button.
- **Claim checklist and state picker** keep the next action adjacent to the control that determines it. The checklist puts text and the checkbox together and uses a separate source link on each row. The state picker pairs the native select with an amber destination link.
- **Interaction** uses color, fills, and underlines for state. The page scrolls smoothly between anchors and uses instant scrolling for reduced-motion preferences.

## Do's and Don'ts

- Use amber for the important action or progress cue in a region.
- Align topic cells and resource rows on shared rules.
- Keep the source link and bookmark easy to reach when result actions stack.
- Avoid contour artwork in the resource list and inside controls.
- Avoid conveying saved or completed status through color alone.
