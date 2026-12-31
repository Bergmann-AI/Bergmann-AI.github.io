---
name: Bergmann AI
description: KI-Chatbots, Automatisierung und Websites für kleine Betriebe, als ruhiger Text auf der Nacht über der Erde gesetzt.
colors:
  ivory: "#f3eee2"
  bergmann-blue: "#3b92f7"
  bergmann-blue-light: "#0faefc"
  warm-grey: "#bcb8ae"
  night: "#06070a"
  deep-night: "#02040b"
  sheet: "#121419"
  ink-dark: "#0b0d12"
  ink-soft: "#4f4a41"
  bronze: "#6f5c37"
  cream: "#ead9bd"
  ink-cream: "#47423a"
  bronze-cream: "#65532f"
  veil: "rgba(2, 4, 11, 0.72)"
  hairline: "rgba(243, 238, 226, 0.16)"
  hairline-strong: "rgba(243, 238, 226, 0.3)"
  tint: "rgba(255, 255, 255, 0.08)"
  error-rose: "#ffb8ab"
  intro-ice: "#8cccff"
typography:
  display:
    fontFamily: "Instrument Serif, Georgia, serif"
    fontSize: "clamp(40px, 3.81vw + 23.2px, 72px)"
    fontWeight: 400
    lineHeight: 1.02
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Instrument Serif, Georgia, serif"
    fontSize: "clamp(38px, 2.476vw + 28.34px, 64px)"
    fontWeight: 400
    lineHeight: 1.04
    letterSpacing: "-0.01em"
  title-large:
    fontFamily: "Instrument Serif, Georgia, serif"
    fontSize: "34px"
    fontWeight: 400
    lineHeight: 1.1
  title:
    fontFamily: "Instrument Serif, Georgia, serif"
    fontSize: "26px"
    fontWeight: 400
    lineHeight: 1.15
  title-small:
    fontFamily: "Instrument Serif, Georgia, serif"
    fontSize: "22px"
    fontWeight: 400
    lineHeight: 1.15
  price:
    fontFamily: "Instrument Serif, Georgia, serif"
    fontSize: "30px"
    fontWeight: 400
    lineHeight: 1
    fontFeature: "\"tnum\" 1"
  lead:
    fontFamily: "Work, Work Sans, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Work, Work Sans, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
  body-small:
    fontFamily: "Work, Work Sans, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "Work, Work Sans, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 500
    lineHeight: 1
  code:
    fontFamily: "GMono, Geist Mono, ui-monospace, monospace"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0.04em"
rounded:
  button: "2px"
  bar: "3px"
  sheet: "4px"
  logo: "8px"
  phone-screen: "8px"
  phone: "14px"
  circle: "50%"
spacing:
  s-1: "4px"
  s-2: "8px"
  s-3: "12px"
  s-4: "16px"
  s-5: "24px"
  s-6: "32px"
  s-7: "48px"
  s-8: "64px"
  s-9: "96px"
  item-gap-row: "40px"
  item-gap-column: "56px"
components:
  button-primary:
    backgroundColor: "{colors.ivory}"
    textColor: "{colors.ink-dark}"
    typography: "{typography.label}"
    rounded: "{rounded.button}"
    height: "44px"
    padding: "0 24px"
  action-link:
    textColor: "{colors.bergmann-blue}"
    typography: "{typography.label}"
    height: "44px"
    padding: "0"
  choice-word:
    textColor: "{colors.warm-grey}"
    typography: "{typography.label}"
    height: "44px"
    padding: "0"
  choice-word-selected:
    textColor: "{colors.ivory}"
    typography: "{typography.label}"
    height: "44px"
  bubble-visitor:
    backgroundColor: "{colors.ivory}"
    textColor: "{colors.ink-dark}"
    typography: "{typography.body}"
    rounded: "{rounded.button}"
    padding: "11px 15px"
  bubble-bot:
    backgroundColor: "{colors.tint}"
    textColor: "{colors.ivory}"
    typography: "{typography.body}"
    rounded: "{rounded.button}"
    padding: "11px 15px"
  line-code:
    textColor: "{colors.bergmann-blue}"
    typography: "{typography.code}"
  sheet:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ivory}"
    rounded: "{rounded.sheet}"
    padding: "28px"
---

# Design System: Bergmann AI

## Overview

**Creative North Star: "Schrift auf der Nacht"**

The page is set like an evening edition printed onto the night sky: the turning earth stays behind everything, and the content stands on it as plain text, without a single box. Headings speak in a narrow, upright serif with an italic second half; the reading text is a quiet sans in warm grey. Light comes from ivory type and a few marks in the Bergmann AI blue, never from glow.

The owner chose this world on 17.11.2026 from example pictures (look D, "nur Text, keine Umrandung") and retired the earlier light-blue glow and glass look. Density stays calm: each section holds one two-part heading and one group of content, kept together by space (40 to 56px gaps) instead of frames.

**Key Characteristics:**
- No cards, boards, panels, glass, halos or coloured borders around content; grouping is space and alignment.
- Instrument Serif 400 for every heading, name and price; Work Sans for everything people read or press.
- Ivory for type and the one filled button, the Bergmann AI blue as a gradient from left to right for links, line icons, marks and highlights.
- A dark veil behind every section after the hero calms the earth so text keeps its contrast.

## Colors

Ivory and the Bergmann AI blue on near-black, with the photographic earth as the only other colour. Blue replaced champagne on the owner's wish of 12.12.2026 ("ein Blau wie das Bergmann-AI-Blau, aber immer mit einem cleanen Farbverlauf von links nach rechts").

### Primary
- **Ivory** (#f3eee2): headings, emphasis, the one filled button per action group, the visitor's speech bubbles, the diagram's station rings, focus outline.

### Secondary
- **Less blue (owner, 12.12.2026, same day):** blue now marks only the hero word, every arrow, chosen states (choice row, template switch, view menu) and progress marks. Text links are ivory with a blue arrow; facts, "Paket", list rings and price dots are warm grey; line icons are ivory. The veil behind sections and the dark patch behind the hero are gone so the earth shows fully; text holds with a tight 2px shadow (wide blurred shadows showed as boxes). Where the list below says otherwise, this line wins.
- **Bergmann Blue** (gradient #3b92f7 to #0faefc, left to right): the logo's blue (#077cf2 lifted a little so 13px type holds 6.4:1 on night) running into the logo's light blue. Always the gradient, never a flat fill: the highlighted word in the hero (italic), every secondary action as a text link (its arrow in the end blue), the facts and chosen row of the choice, the italic "Paket", thin line icons, list rings, price dots, line codes, the intro's progress line, the curtain's ticks and progress line, the chosen view in the view menu. Flat #3b92f7 only where a browser cannot draw a gradient: selection background, checkbox tick.

### Tertiary
- **Intro Ice** (#8cccff): only the glass rim and slow light sweep of the intro word, set in assets/3d/film.js; the owner kept it blue on 17.11.2026. Never on the page itself.

### Neutral
- **Warm Grey** (#bcb8ae): body copy, descriptions, labels, the italic second half of section headings, unselected choice words.
- **Night** (#06070a): the navigation bar and the base ground; station fill in the diagram.
- **Deep Night** (#02040b): the page behind the earth canvas and the still earth picture.
- **Veil** (rgba(2, 4, 11, 0.72)): laid over the earth behind every section after the hero; the trust section fades into it from transparent over its first 220px.
- **Sheet** (#121419): the only floating surfaces, the request dialog and the chatbot consent note.
- **Ink Dark** (#0b0d12): text on ivory.
- **Hairline / Hairline Strong** (ivory at 16% / 30%): the navigation's bottom rule, input borders. Price rows and questions have no rules; air parts them.
- **Tint** (white at 8%): the chatbot's speech bubbles and avatar.
- **Error Rose** (#ffb8ab): only form error text.

### Named Rules
**The No Light Blue Rule.** Hellblau (#8fe3ff) and the old line colours (#6ea8ff, #b9c9ff) are retired. The Bergmann Blue gradient is not light blue: it starts at the logo's blue and stays as deep as small type allows. Line codes keep their letters but not their colours. The one exception is the intro word, whose glass letters keep their ice-blue rim (Intro Ice).

**The One Fill Rule.** Ivory fill marks exactly one action per group; everything else is a blue gradient text link.

## Typography

**Display Font:** Instrument Serif 400 roman and italic (self-hosted WOFF2, SIL OFL; fallback Georgia)
**Body Font:** Work Sans 400/700 (self-hosted as the CSS family "Work"; fallback system-ui)
**Label/Mono Font:** Geist Mono 400 (self-hosted as "GMono"), only for line codes and diagram labels

**Character:** A tall, narrow editorial serif carries every name and heading; the plain sans keeps the reading text and the controls practical.

### Hierarchy
- **Display** (400, clamp(40px, 3.81vw + 23.2px, 72px), 1.02): the hero heading only, centred, the first word italic in the blue gradient. Capped at 72px so the long, owner-chosen headline does not crowd the buttons.
- **Headline** (400, clamp(38px, 2.476vw + 28.34px, 64px), 1.04): section headings, a statement in ivory and an italic continuation in warm grey.
- **Title Large** (400, 34px, 1.1): trust promises, the three service names, the chosen trade, "Auf Wunsch erweiterbar".
- **Title** (400, 26px, 1.15): the six problems, FAQ questions, offer names; the turn sentence of the problem section is italic at 27px.
- **Title Small** (400, 22px, 1.15): office-automation items, chat names, the owner's name.
- **Price** (400, 30px, 1, tabular): setup and monthly prices; 22px for the monthly price below 1024px.
- **Lead** (Work Sans 400, 18px, 1.5): section intros.
- **Body / Body Small** (Work Sans 400, 16px / 14px): descriptions; item texts are 14px.
- **Label** (Work Sans 500, 15 to 16px): buttons, links, choice words.
- **Code** (Geist Mono 400, 13px, +0.04em): C1, M2, B3; 11 to 12px inside the route diagram.

### Named Rules
**The Roman Statement, Italic Continuation Rule.** A section heading is one sentence in roman ivory plus one in italic warm grey; never a label above it.

**The Serif Is Not Bold Rule.** Instrument Serif appears only at 400; emphasis comes from size and italics.

## Layout

One 1280px container with 80px gutters at desktop (24px on phones), the kit's 4/8 spacing scale, sections padded 120px above and 72px below and growing with their content. Groups of items sit in a 3-column grid with 40px row and 56px column gaps (2 columns below 1024px, 1 below 540px); the two trust promises sit side by side with 56px between; questions run in two columns from 900px. Prices are rows parted by 32px of air (no rules) that reflow at 1024 and 640px; questions are parted by 48px. The route diagram runs left to right at desktop and turns vertical below 900px.

The intro comes first: the word "Bergmann AI" (Playfair Display Italic, baked into a distance-field texture, not a web font) with the turning globe seen through its glass letters, which keep a cool ice-blue rim and light sweep; scrolling flies into the letters, then the hero rises over the earth. Without WebGL a still of the globe stands behind the page.

## Elevation & Depth

Flat. Depth is the earth itself behind a dark veil; content never lifts off the ground. Only the two floating layers carry a dark drop shadow, and all page text carries a soft dark shadow so it reads over bright parts of the earth.

### Shadow Vocabulary
- **Text lift** (`text-shadow: 0 1px 14px rgb(2 4 11 / .75)`): all text in main and the closing; none on ivory fills.
- **Float** (`0 24px 60px -18px rgb(0 0 0 / .8), 0 2px 8px rgb(0 0 0 / .3)`): the consent note; the request dialog uses `0 30px 80px -20px rgb(0 0 0 / .8)`.

### Named Rules
**The No Frame Rule.** No border, fill, glow or shadow around a group of content. If something needs grouping, give it space.

## Shapes

Nearly square: 2px corners on buttons, speech bubbles and inputs, 4px on the dialog and the consent note, 3px on the template pictures in the sky stage. Circles for station rings, list rings, price dots, avatars and the status dot. Lines are 1px hairlines; diagram lines 1.2 to 1.4px in the blue gradient.

## Components

### Buttons
- **Shape:** 2px corners, 44px tall.
- **Primary:** ivory fill, ink-dark text, 0 24px padding, an arrow whose stem grows on hover.
- **Secondary:** a blue gradient text link without fill or border, with a drawn arrow after links; underlined on hover, 32px from the primary.

### Choice Words (industries, website examples)
- **Style:** plain Work Sans words in warm grey, 44px tap height.
- **Selected:** ivory with a 1px blue gradient line below.

### Items (problems, office automation, extras)
A thin line icon in the blue gradient (28px, 1.3 stroke) beside a serif title and a short warm-grey text; no tile behind the icon.

### Route Diagram (signature component)
Inputs, the AI flow and results as words beside ivory station rings, joined by thin blue curves into one station left and one right of the four numbered steps; the error alarm hangs below on a dashed line. Light points ride the lines; reduced motion removes them.

### Chat Preview
A short conversation beside the chatbot card's words (desktop: words left, preview right): name and status, visitor bubbles in ivory on the right, the bot's in tint on the left. No window around it.

### Offer Rows
Rows without rules, 32px apart: blue gradient ring (the Premium rows a golden crown), serif name (the package marked by an italic blue "Paket"), warm-grey description, serif prices, a blue text link on the text edge.

### Navigation
Fixed 72px bar on night with an ivory hairline below, logo plus serif wordmark, Work Sans links, one ivory button; below 480px the button hides behind the menu toggle. With a chosen view, the links and the button follow the view, and the view chip sits beside the wordmark; below 640px the chip takes the button's place in the bar.

### Choice of Concern (adaptive page, 12.12.2026)
Right after the hero: "Was führt Sie zu mir?" as a serif heading with the italic second half, then six choice rows on ivory hairlines in three columns (two on a tablet, one on a phone). Each row: serif title with a blue arrow on the right, a warm-grey line of what the visitor gets, one fact in blue gradient mono (no prices here: prices stay in the second half of the page). The chosen row turns its hairline and title into the blue gradient. Below: "Ganze Seite ansehen" as a blue text button, and while the page is still closed, Impressum and Datenschutz in warm grey.

After a choice a curtain in night opens from the tap: mono kicker "Ihre Seite wird gebaut", the concern as a big serif title, the plan of sections on hairlines with blue ticks, a one-pixel blue progress line. It lifts after about a second and a half (any tap or key skips it), and the parts in view fly into place. In the bar, next to the logo, a quiet hairline chip names the view ("Ansicht: Büro") and opens a menu to switch. At the end of a view, "Weitere Themen" lists the left-out sections as blue text buttons. With reduced motion there is no curtain and no flight: the page simply switches. Engine and its colours: `assets/adaptiv/` (copied from the Solar template), the page sets the `--adaptiv-*` tokens.

### The Robot (owner, 27.12.2026, film look 29.12.2026)
An android of our own that looks like one in a feature film stands between the earth and the page from the end of the intro to the end of the choice. White lacquer with light wear; at the joints real mechanics in dark metal and steel with bolts, braided cables and hoses (one red line is the only colour); black rubber pads on fingers and palm; a calm face with silver-blue eyes. No blue light on him and no see-through joints (owner, 29.12.2026).
- Light: a film set. One large soft key from the front left, a warm sun edge from behind right, a cool edge from the earth behind left, weak fill; shadows are soft and traced ahead of time. Filmic tone curve (AgX), about 1% grain, a gentle focus pull when he arrives. The body falls into the dark below the chest.
- Hero: centred, head at a third of the screen height, both palms on the glass, the headline over his chest. The strike cracks the glass (fine cracks, small splinters), without a flash.
- Choice: his head fills the heading row, to the right of the question (on a phone 30svh of free room above it), and one hand points at the mouse, the focused row, or on a phone the row nearest the middle, whose hairline turns blue. The pointing arm changes at the middle of the page (owner, 27.12.2026): left of it one arm, right of it the other, while the free arm sinks to the side. The shoulder never leaves the body; out of reach the arm only stretches towards the mouse. A tap shows one small, short ring at the fingertip.
- Text on top: a soft mask cut from the real text lines holds the picture (robot and earth) down right behind the letters, so every line keeps at least 4.5:1 (large headings 3:1). No box, no veil over the rest.
- Shadows on his arms are traced for the poses he really takes, once for the opening and the choice, once for the desk, and stay smooth on the white lacquer.
- Sharpness: always drawn at the full resolution of the screen (3x phones may go down to 2.25x; only below 24 frames a second there is one step under that), and finer than the screen where the graphics chip has room (up to 3x on phones, 2x on monitors). Hard edges are smoothed twice. When frames come late only things nobody sees give way: the earth out of focus, how far reflections look. If that does not help, everything goes back to full (`governor` in `scene.js`).
- On low laptop screens (up to 860px) the rows close up so question, robot and all six rows fit under the bar.

### The Worlds (sections, owner, 30.12.2026)
Behind every section stands one scene of our own, lit and shot like a feature film: a vault door (Worauf Sie sich verlassen können), the robot sorting mail at his desk at night (Büro; in the view "n8n" a marble run), a small helper on one wheel with a sign (Fragen), precision scales with weights and a crown (Preise), a clockwork around the earth that shows the visitor's real time (closing). One figure per section, in steel, brass, white lacquer, dark wood, leather and paper; warm key light, cool edge, black room. No glow, no neon, no blue parts, no stock models.
- Craft (owner, 31.12.2026: higher quality for all 3D objects): real things have rounded edges, seams, screws, engraved scales, knurled knobs, stitched leather. Dark walnut is a real scanned surface, brushed and swirled steel is drawn as real polishing marks, and a real room is mirrored faintly in metal and lacquer. Neighbouring parts mirror each other. Highlights run smooth and unbroken along thin rods and gold edges: no dashes, no shimmer, no blotches on white. Come close or turn a figure and it must still hold.
- Picture: the opening shot has free room for the figure, on wide screens right of the heading, on tall ones above it. Then the text runs over the picture: the camera moves closer, the light goes down to about half and the figure falls out of focus. Where two sections meet, both sink into a dark band. The figure is sharp, the room behind it soft like through a fast lens.
- In the view "Website" the owner's evening clouds are the backdrop and the figures stand in front of them, with the clouds mirrored in metal and floor. The sky stage itself carries no figure.
- Text: the same soft masks as for the robot, cut from the real lines, plus the dimmed light. Small text keeps at least 4.5:1 against the brightest spot behind it, also while the vault stands wide open. No box, no veil.
- Touch: every figure turns with the mouse or a sideways swipe (a quarter turn at most, springs back softly) and answers a click or tap once, physically: scales dip, the crown hops, the door swings and a sealed letter flies out, a red ball runs through the marble run and rolls towards the visitor, the desk lamp goes off and on, the helper waves, the gears whirl. In the opening the globe itself turns under the hand. Up and down always scrolls; text, links and buttons are never caught.
- The trust card's buttons "Freigeben" and "Ändern" are real: they open and close the vault, and the line above them says what happened (`aria-live`). In the closing the clockwork gathers speed while the pointer rests on "Nachricht schreiben".
- Hint: once, in plain 14px text without a box, always below the figure: on a laptop when the pointer rests on it ("Ziehen oder klicken"), on a phone by itself ("Anfassen erlaubt: wischen oder tippen"). Never at the pointer: there it would lie on white lacquer and fail the contrast. It scrolls with the page text and never comes back after the first use.
- Speed: a world loads within about two and a half screens of being seen, or when its choice card is pointed at; at most two are drawn at once, on one canvas for the whole page. When frames come late, the room behind gives way first, then the figure's mirror image in the floor. The figure keeps the full sharpness of the screen. No pattern smaller than a few pixels and no scattered dots on a figure: at phone size both read as coarse pixels (owner, 31.12.2026).
- Without WebGL, with data saving or if a file fails: a still of the same scene. With reduced motion: the opening shot, standing still, nothing to grab.

### Sky Stage (websites, owner, 12.12.2026)
Where the website preview starts, one full screen of sky takes over (the earth behind the page steps back while it shows). It stands complete at once: the flight from space that used to play first is gone (owner, 27.12.2026). The three templates, each as a laptop and a phone picture, stand as one curved band above a sea of clouds, like the owner's reference reel: the middle stands flat, the sides come nearer and grow, the eye sits a little above the band. The pictures touch, with 3px corners, a fine warm rim (rgb(255 238 220 / .26)) and a soft drop shadow; the front clouds pass over their feet. At the end of the run the band rises a little and the clouds go dark into the page.
- Desktop with a mouse: the stage stays, the band follows the scroll (one template pair per stop), and dragging with the mouse scrolls too. Phones and tablets: swipe, the band snaps per picture. Arrows and the counter "01 / 03" bottom right, everywhere.
- Words: heading top left in serif with the italic second half; bottom left a 13.5px meta line ("Vorlage · Getränkemarke"), the sentence about the template in serif, and "Ähnliche Website anfragen" as a text button. The band is fitted between heading and caption on every screen; on very low screens (phone landscape) heading and sentence stay for screen readers only.
- Light: a soft full-width gradient darkens the top a little and the foot from just under the band down to 76% black, deep enough for 8:1 behind the caption. No box behind any text.
- Video: only the pictures in view load and play; "Anhalten" stops them. With reduced motion the band stands, the arrows switch, the videos start on "Abspielen". Without JavaScript a row of stills scrolls sideways.

### Request Dialog and Consent Note
Sheet surface, 4px corners, hairline border, serif heading, square inputs with ivory focus outline.

## Subpage /websites/ (Websites für lokale Betriebe)

The owner's sales page for websites (decisions of 18, 20, 22, 23, 24, 25 and 27.11.2026). It keeps every rule above, but it is set in daylight: since 24.11.2026 the sections that were brown (before that, night) stand on Cream, the others on Ivory, and there is no dark section any more. Its one object is a phone that shows the owner's template Luxus-Scroll live. Its one material is brown leather, from the owner's own picture: the logo. The filled buttons pick up its brown as a flat colour (Cognac, since 27.11.2026).

### Cream and Ivory
- **Alternation:** cream sections and Ivory sections take turns (hero and the template scene, prices and the closing are cream; "Im Preis enthalten", the process and the questions are ivory). The step between them is soft (1.2:1): a change of paper, not of light. Every section carries data-theme="light" (dark type) and data-ground="cream" or "ivory".
- **Cream** (#ead9bd): the owner's colour #f7e6ca, one step darker (OKLCH lightness -0.04); the owner chose it from two previews on 24.11.2026. Hero, scene, prices, closing, the navigation and the phone menu.
- **Ink Dark** (#0b0d12, 14:1 on Cream): headings on every ground.
- **Cognac** (#5a3620, owner 27.11.2026: the leather off the buttons, "eine Farbe, die zur Website passt"): every filled button, in the navigation, the hero, the scene, "Im Preis enthalten", the prices, the closing, the phone menu, the request dialog and the skip link. Chosen from three previews (Espresso #3b2014, Cognac, Bronze #65532f): a warm brown like the leather in the logo, but flat, and clearly apart from the Bronze text links. Ivory text 9.1:1; hover lifts it to #6a4128 (7.6:1). From 25 to 27.11.2026 the buttons wore the owner's leather picture (websites/assets/leder.webp, made by websites/_werkzeuge/leder-knopf.py); those files are no longer used.
- **Ink Cream** (#47423a, 7.2:1 on Cream, 8.6:1 on Ivory) and **Bronze Cream** (#65532f, 5.4:1 on Cream): reading text, the italic heading continuation and marks on cream (the italic "Websites", text links, tags). The navigation uses them on both grounds.
- **Ink Soft** (#4f4a41, 7.6:1 on Ivory) and **Bronze** (#6f5c37, 5.6:1 on Ivory): reading text and marks on Ivory. On cream they would fall to 6.4:1 and 4.7:1, hence the darker pair.
- **Dawn:** the scene ends in Cream → Ivory over its last 24svh on desktop (44svh until 25.11.2026), 20svh below 900px (--g-bottom, part of the scene's own background).
- **Request dialog:** an Ivory sheet (data-ground="ivory") over a warm dim (rgb(38 28 16 / .55)); inputs on Paper (#fbf9f3) with a #8c8273 edge (3.6:1), placeholder #6b6357 (5.6:1), errors in #9e3321 (6.2:1 on Ivory).
- **The One Fill Rule:** the filled button is Cognac with Ivory text.
- **Navigation:** the bar always takes the exact colour of the ground under its lower edge (main.js samples the section grounds and their gradients); its type is dark everywhere.
- **Browser surfaces:** selection in Ink with Ivory text, scrollbar thumb #8f7650 on a Cream track (3.1:1), focus ring in Ink, theme-color Cream.

### The logo
- On this page the mark is the owner's leather logo (owner, 25.11.2026): the same B with the mountain, in dark brown leather with stitching and gold edges. It replaces the computed leather version of the same day.
- websites/_werkzeuge/logo-freistellen.py cuts it out of the owner's image (websites/_werkzeuge/quellen/logo-leder-inhaber.png, kept unchanged) and writes websites/assets/logo-leder.webp (128px, the B across 93% of the width like logo.webp, shown at 32px in the navigation and the footer). The cut-out is made for the light grounds of this page; a dark ground would need a cleaner one. A faint drop shadow (0 1px 1px, dark brown at 35%) lets it lie on the page like a piece of leather.
- The home page and the favicon keep the blue mark.

### Layout (desktop, from 900px)
- Hero heading (owner, 25.11.2026): "Websites, die Ihren Betrieb voranbringen", "Websites," in italic Bronze. From 900px its size follows the text column (min(--t-h1, column width / 7.2); the longer line "Betrieb voranbringen" measures 6.95 times the font size), so it always sits on two lines and the hero stays within one screen down to 1366 x 768 (about 87px at 1440, 82px at 1366, 61px at 1024). Below 900px it keeps --t-h1 (46px at 390, also two lines). A fifth word delay (.28s) joins the load sequence.
- Hero and scene: content in the left six of twelve columns, the phone in the right six; every split starts its right column on grid line 7 (24px column gap).
- One phone only (owner, 25.11.2026): it stands still where the hero shows it, from the first pixel to the end of the scene's content, and only the template in it moves; then it scrolls away with the scene. Beside it each step of the scene stays at the phone's height (sticky, 30svh under the navigation) until the next one takes its place, so there is always text beside the phone and no empty stretch.
- After the scene there is no phone, and the text uses the full width (owner, 25.11.2026). The sections are as tall as their content (no minimum of one screen), so no screen is empty: "Im Preis enthalten" has its heading in columns 1 to 6 and its sentence in 7 to 12, top-aligned, and the seven items below in two halves (from 1024px; each item keeps 64px free on its right so the tag stays clear of the next one); the process shows its four steps side by side (from 1024px); the prices show six offers as three rows of two (owner, 06.12.2026; see "Prices" below); the questions run in two columns; the closing keeps its text in eight columns and sets the wordmark "Bergmann AI" across the whole content width (font size = container width / 4.66, measured from the typeface; indented .04em so the ink of the italic B starts on the left line).
- Below 900px everything stacks and there is one small phone only (owner, 23.11.2026): it stands under the hero text, runs the template live, scrolls up with the hero and then stays docked 16px under the navigation through the scene while the template scrolls in it; the scene's heading, step titles, step texts and button fade out over 64px before they reach its lower edge. It leaves with the end of the scene while the button still stands fully below it. The scene opens with an area without text (owner, 25.11.2026; 720svh above its heading, only with JavaScript): as soon as the phone has docked, it grows as you scroll, over 45svh, to nearly the height of the screen (at most its 776px base size, between the page margins, centred under the navigation); the page stands still while the whole template runs in it from top to bottom; then it shrinks back over 45svh and the heading comes in from below. With reduced motion the phone stays small and docked while the template runs. Its height is 36svh (240 to 400px) on tablets and 34svh (220 to 320px) on phones, so a little more than half of the screen stays free for reading. On short screens (below 560px high, a phone held sideways) it does not dock and scrolls away with the hero. The scene's large phone stage is gone there and stays only as the screen-reader description.

### Prices (owner, 25.11.2026)
- Six offers in the owner's order, highest price first (owner, 06.12.2026): Premium-Website mit Chatbot, Premium-Website, Website mit Chatbot, Website für lokale Betriebe, KI-Website mit Chatbot, KI-Website. The Premium row carries a golden crown before its name (Lucide crown, gold gradient #f3dc9a to #9c7230 with a dark edge #6f5226 so it holds on cream); on the home page the crown replaces the dot of both Premium rows. Each row is one kind of website ("Premium-Website", "Website", "KI-Website", in italic Bronze at h3 size, with one honest sentence on what it is); beside it the two offers, first with, then without chatbot. From 1024px the row is 4 + 4 + 4 columns; from 768px name, sentence, prices and link of the two offers sit on shared rows (subgrid), so the prices line up even when a name wraps; below 768px everything stacks in the owner's order.
- Each offer: name (h3, "Paket" in italic Bronze), one line, the set-up price large, "Pflege pro Monat, freiwillig" with the monthly price, a text link to the request. No boxes, no badges beyond "Paket"; the rows are parted by air.
- Below: the new-customer discount as its own block ("10 %" in italic Bronze in an h3, one sentence, the filled button "Website mit Rabatt anfragen", which opens the request dialog with the discount ticked), then the three conditions in three columns under the offer columns, the legal line and the link to all offers.
- The request dialog lists the six offers and has a checkbox "Neukunden-Rabatt nutzen" (20px, accent Bronze Cream, the whole line is the target). The home page has the same six offers as rows in its price list, the same checkbox and a text link to the discount.

### The phone
- The one rounded object: 9 : 19.4, 52px corners at its 360 x 776 base size, a 2.6px metal ring (145° gradient, highlights on two corners) around black glass, 43.2px corners on the screen, a camera island, side keys. Drawn in CSS, so it stays sharp at every size.
- It never rotates (owner, 22.11.2026). One fixed phone (.device) lies between the section grounds and their text and is moved only by transform. Two HTML phones hold its places (.phone[data-pose]: hero and wandel), carry the screen-reader description and are the still fallback. On desktop it no longer glides from place to place (owner, 25.11.2026: it moved too much and was briefly covered by the navigation); it stands still at the hero place, as described under Layout.
- Its screen runs the template vorlagen/luxus-scroll in a 390 x 869 frame, scaled to the screen. On desktop the whole template runs from top to bottom between the first pixel and the end of the scene, while the phone stands still. Below 900px it scrolls only once the whole phone is in view (owner, 23.11.2026), and the whole template runs in the grown phone at the start of the scene; during the steps it then stands at its closing. Its placeholder testimonials are hidden in the phone.
- The template is loaded with ?handy=1 (owner, 25.11.2026), so that the four steps of the scene are true in the phone: reading text 16px, labels from 12px, controls at least 44px high, a call button beside "Flug planen" and a round chat button at the bottom right, in the template's own gold. Its typefaces stay; without ?handy=1 the template is the unchanged replica. The scene has four steps since the same day ("Eine Vorlage zum Ansehen" is gone): large type, a button to call, short loading time, a chatbot.
- Until the template has loaded, a still of its first frame stands in the screen (assets/handy/vorlage-zu-460/580.webp); the HTML phones show its opened hero (vorlage-start-300/460/580.webp).
- The chatbot bubble over the template appears at the step "Chatbot"; it wears the template's colours (cream, gold), not the page's. It stays hidden while the grown phone shows the whole template (below 900px).
- A soft shadow lies under the phone, at full strength on every ground since all of them are light; no glow anywhere.

### Motion on the subpage
- Load (once, CSS only): the hero heading rises word by word out of its line, then lead, buttons and the owner's name fade up; the phone glides up from below. Ease cubic-bezier(0.16, 1, 0.3, 1), 0.8 to 1.15s, staggered 70 to 100ms.
- The scene: its heading appears word by word as it scrolls into view (from 20% to full opacity), the steps light up at the reading line, and the template scrolls in the phone. This is the page's one authored moment, chosen by the owner ("edel wie die Vorlage").
- Everything else stands still while scrolling.
- Reduced motion: no load sequence, no word-by-word reveal; the phone follows the page without easing (on desktop it stands still anyway); the template follows the scroll directly and uses its own calm crossfades.

### Type additions
- Step, item, offer and question titles (h3): Instrument Serif 400 at 30px (28px tablet, 26px phone).
- Route numbers: italic Bronze at title size, inline before the title.
- Set-up prices: 46 to 64px; monthly prices 34px.

## Do's and Don'ts

### Do:
- **Do** let text stand on the veiled night ground and group it with 40 to 56px of space; part rows of prices and questions by air, not rules.
- **Do** set every heading, name and price in Instrument Serif 400, the second half of a section heading in italic warm grey.
- **Do** keep one ivory button per action group and make every other action a blue gradient text link with an arrow.
- **Do** draw icons as thin blue gradient lines beside the text.
- **Do** keep the veil behind every section after the hero.

### Don't:
- **Don't** put cards, boards, panels, glass, glow, halos or coloured borders around content (the owner's choice of 17.11.2026).
- **Don't** bring back light blue or the old line colours; line codes stay mono letters in the Bergmann Blue gradient. The intro's glass word keeps its own ice-blue rim.
- **Do** run every blue from left to right as the one gradient; **Don't** set the blue flat where a gradient can be drawn, or bring back champagne on this page (it stays only in the template pictures and on the subpage `websites/`).
- **Don't** use Bricolage Grotesque or a bold serif.
- **Don't** round corners beyond 4px, except the phone picture and circles.
- **Don't** set reading text in the serif or in Geist Mono.
