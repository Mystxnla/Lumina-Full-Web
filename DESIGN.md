---
name: Lumina
description: "Persiapan UTBK bergamifikasi di peta pulau awan"
colors:
  night-950: "#08113a"
  night-900: "#0d1a4a"
  night-800: "#15296d"
  night-700: "#1f3f9a"
  sky-500: "#4a86de"
  sky-300: "#94c3f2"
  sky-100: "#e3eefb"
  teal-800: "#17565f"
  teal-600: "#2b8f96"
  teal-400: "#5fc9c2"
  teal-100: "#e2f6f1"
  paper: "#f4efe5"
  paper-2: "#ece5d8"
  paper-line: "#d8c9a3"
  slate: "#3b4255"
  slate-soft: "#4a5366"
  slate-mute: "#6b7385"
  gold: "#ffd780"
  gold-deep: "#c9a45a"
  gold-soft: "#fff1c4"
  ruby: "#c4574f"
  ruby-soft: "#fbe4df"
typography:
  display:
    fontFamily: "\"HYWenHei 85W\", ui-rounded, system-ui, sans-serif"
    fontSize: "2.6rem"
    fontWeight: 800
    lineHeight: 1.08
  headline:
    fontFamily: "\"HYWenHei 85W\", ui-rounded, system-ui, sans-serif"
    fontSize: "3.5rem"
    fontWeight: 800
    lineHeight: 1.12
  title:
    fontFamily: "\"HYWenHei 85W\", ui-rounded, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 800
    lineHeight: 1.2
  body:
    fontFamily: "\"HYWenHei 85W\", ui-rounded, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "\"HYWenHei 85W\", ui-rounded, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.5
    letterSpacing: "0.2em"
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "40px"
  section: "80px"
components:
  button-primary:
    backgroundColor: "{colors.paper-2}"
    textColor: "{colors.slate}"
    rounded: "{rounded.full}"
    padding: "0 28px 0 8px"
  button-primary-hover:
    backgroundColor: "{colors.paper-2}"
  button-ghost-light:
    backgroundColor: "rgba(255,255,255,0.1)"
    textColor: "{colors.paper}"
    rounded: "{rounded.full}"
    padding: "0 28px 0 8px"
  button-ghost-dark:
    backgroundColor: "rgba(255,255,255,0.6)"
    textColor: "{colors.slate}"
    rounded: "{rounded.full}"
    padding: "0 28px 0 8px"
  input-text:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.slate}"
    rounded: "12px"
    padding: "0 16px"
    height: "48px"
  card-item:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.lg}"
    padding: "24px"
  panel-paper:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.lg}"
    padding: "20px"
  accordion-item:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.lg}"
    padding: "12px 24px"
  badge-slate:
    backgroundColor: "{colors.slate}"
    textColor: "{colors.gold}"
    rounded: "{rounded.full}"
    padding: "4px 12px"
  nav-link-active:
    backgroundColor: "{colors.paper-2}"
    textColor: "{colors.slate}"
    rounded: "12px"
    padding: "0 12px"
---

# Design System: Lumina

## Overview

**Creative North Star: "The Dreamward Menu"**

Lumina's visual language is an RPG game menu that lives in a night sky. Every screen feels like turning a new page in an adventure book — warm parchment panels float against deep navy heavens, gold accents glint like starlight, and teal-green islands mark progress on a dreamy cloud map. The system is warm and playful, never clinical or academic; it invites the next tap the way a game menu invites the next quest.

The density is generous: controls breathe with ample padding, text sits in comfortable measure, and illustrations earn their space rather than filling gaps. The aesthetic avoids both sterile edtech minimalism and chaotic game-UI noise. It occupies a middle ground: clearly structured content wrapped in a world that rewards exploration.

**Key Characteristics:**
- **Parchment-on-night duality:** light `paper` surfaces for content and interaction, dark `night` backgrounds for atmosphere and navigation.
- **Gold as the voice of achievement:** stars, XP chips, active rings, and eyebrow labels all speak in gold.
- **Pill-shaped controls with icon dots:** every primary button carries a circular icon bay at the leading edge, like a game-menu confirm button.
- **FourStar motif:** a recurring four-pointed star ornament appears in eyebrows, badges, tickers, dividers, and navigation — the system's signature glyph.
- **Stamp and cloud-band craft:** scalloped stamp borders and procedurally-drawn cloud layers add hand-crafted texture that separates Lumina from template-generated UI.

## Colors

A dual-world palette: deep navy night skies for immersive backdrops, warm parchment for readable content surfaces, gold for achievement and emphasis, teal for progress and success, and ruby for errors.

### Primary
- **Starlight Gold** (`#ffd780`): The voice of achievement, progress, and emphasis. Used for active island rings, star ratings, XP chips, eyebrow labels, focus outlines, and the FourStar motif. Appears on both dark and light surfaces.
- **Burnished Gold** (`#c9a45a`): Deeper gold for text-on-light contexts where `gold` would fail contrast. Eyebrow text, accordion active rings, progress bar fills, badge text.
- **Dawn Gold** (`#fff1c4`): Lightest gold tint for selected-answer backgrounds, XP label backgrounds, and subtle gold washes.

### Secondary
- **Dream Teal** (`#5fc9c2`): Progress, success, and the dream-island world. Progress bar fills, correct-answer rings, done-island gradients, completion checkmarks.
- **Deep Teal** (`#2b8f96`): Mid-tone teal for progress bar gradient endpoints and badge rings.
- **Teal Shore** (`#17565f`): Darkest teal for text labels on teal-tinted backgrounds.
- **Teal Mist** (`#e2f6f1`): Light teal wash for correct-answer backgrounds and teal badge backgrounds.

### Tertiary
- **Ruby** (`#c4574f`): Wrong answers only. Answer-option rings, "Jawabanmu" label text, browser-mockup close dot.
- **Ruby Blush** (`#fbe4df`): Light ruby wash for wrong-answer backgrounds.

### Neutral
- **Midnight Abyss** (`#08113a`): Deepest background, used for hero gradient tops, dialog backdrops, and the top-bar / sidebar gradient endpoint.
- **Night Sea** (`#0d1a4a`): Primary dark background for hero sections, sky scenes, and navigation chrome.
- **Deep Indigo** (`#15296d`): Mid-dark for sidebar gradients, cloud-band foreground, and X-Ray card header gradients.
- **Horizon Blue** (`#1f3f9a`): Lightest night shade, used in X-Ray header gradients and card-tone blue ramps.
- **Clear Sky** (`#4a86de`): Bright blue accent for cancel-icon strokes and sky-related decorative elements.
- **Cloud Blue** (`#94c3f2`): Light sky for subtle decorative use.
- **Faint Sky** (`#e3eefb`): Nearly-white sky tint.
- **Warm Parchment** (`#f4efe5`): The primary light surface. Body background, card fills, input backgrounds, panel interiors.
- **Aged Parchment** (`#ece5d8`): Secondary parchment for button fills, tab-bar backgrounds, stat-chip backgrounds, and inner-panel contrast.
- **Parchment Rule** (`#d8c9a3`): Border/divider color on light surfaces: input rings, card rings, accordion rings, panel inner-border, progress-bar track rings.
- **Ink** (`#3b4255`): Primary text color. Headings, body text, button text on parchment, input text.
- **Soft Ink** (`#4a5366`): Secondary text for less-prominent labels.
- **Muted Ink** (`#6b7385`): Tertiary text for hints, placeholder text, and supporting descriptions.

### Named Rules
**The Parchment Floor Rule.** Every interactive surface the user reads or taps uses a `paper` or `paper-2` background, never a raw `night` shade. Dark backgrounds are for atmosphere (hero, sky, sidebar), not for content panels or forms.

**The Gold Scarcity Rule.** `gold` appears as a highlight on ≤15% of any given screen's surface area. Its rarity signals achievement; overuse would make it wallpaper.

### Gradient Interpolation
Landing page cloud bands and sky scenes use intermediate hex values between documented swatches for smooth gradient transitions. These are not part of the interactive palette and must not appear on UI controls, text, or backgrounds. They exist only inside `CloudBand` layers and `SkyScene` SVG fills. Examples: `#2c4cae` (between night-700 and sky-500), `#7fa5ee` (light periwinkle sky), `#5fb7d8` (sky-to-teal transition), `#3654b8` (deep sky accent).

### Gradient Interpolation
Landing page cloud bands and sky scenes use intermediate hex values between documented swatches for smooth gradient transitions. These are not part of the interactive palette and must not appear on UI controls, text, or backgrounds. They exist only inside `CloudBand` layers and `SkyScene` SVG fills. Examples: `#2c4cae` (between night-700 and sky-500), `#7fa5ee` (light periwinkle sky), `#5fb7d8` (sky-to-teal transition), `#3654b8` (deep sky accent).

## Typography

**Display Font:** HYWenHei 85W (with ui-rounded, system-ui, sans-serif fallback)
**Body Font:** HYWenHei 85W (same stack; single-font system)

**Character:** A single rounded, heavy Chinese display face used across all roles — from hero headlines to body text. The uniform typeface creates the hand-lettered, storybook feel of an RPG menu. At display sizes HYWenHei reads as decorative and bold; at body sizes its roundness keeps long text friendly and approachable. The font is subset to Latin characters (15 KB) with system fallback for unlisted glyphs.

### Hierarchy
- **Display** (800, 2.6rem / clamp to 4.6rem on desktop, line-height 1.08): Hero headlines only. Gets `glow-text` treatment (blue-white text-shadow) on night backgrounds.
- **Headline** (800, 3.5rem / responsive up to 3.5rem, line-height 1.12): Section titles via `SectionTitle` component. On dark backgrounds, uses `glow-text`; on light backgrounds, uses `text-slate`.
- **Title** (800, 1.25–1.5rem, line-height 1.2): Card titles, dialog titles, accordion questions, X-Ray misconception text, sidebar campus name.
- **Body** (400, 1rem / 1.125rem, line-height 1.625): Paragraph text, explanations, descriptions. Uses `text-slate` on paper, `text-sky-100/80` on night.
- **Label** (700, 0.6875rem–0.75rem, letter-spacing 0.2–0.35em, uppercase): Eyebrow text, stat labels, X-Ray section headers, ticker text. Always uppercase with wide tracking.

### Named Rules
**The One-Face Rule.** Lumina uses a single typeface across all roles. Hierarchy comes from weight, size, tracking, and case — never from a second font family. This keeps the storybook RPG voice consistent.

**The Uppercase Compass Rule.** All labels (eyebrows, stat headers, badge text, section markers) are uppercase with ≥0.2em letter-spacing. This separates wayfinding text from content text without introducing a second typeface.

**The Snap-to-Scale Rule.** Font sizes must use documented type-scale steps or Tailwind named sizes (`text-xs`, `text-sm`, `text-base`, `text-lg`, etc.). Arbitrary pixel values (`text-[13px]`, `text-[15px]`, `text-[10px]`) are never allowed; snap to the nearest step or document a new one.

### Browser Surfaces

The parts the user did not draw still carry the design. These are themed from the palette, not left as browser defaults:

- **Text selection:** `gold-soft` background with `slate` text on parchment surfaces; translucent `sky-500` on night backgrounds.
- **Caret color:** `gold-deep` everywhere.
- **Scrollbar:** `thin` width. `paper-line` track on parchment; translucent white on night backgrounds.
- **Focus ring:** 2px `gold` outline with 3px offset, pill radius (`999px`).
- **Underline offset:** All text links use `underline-offset-4`.

## Layout

The system uses a fluid single-column layout with a maximum content width of `1200px` centered horizontally. Sections stack vertically with generous breathing room (`py-16` to `py-24`, roughly 64–96px between sections).

Landing page sections alternate between full-bleed night-sky backgrounds (hero, ticker) and contained parchment-on-parchment content. Content containers use `px-5` horizontal padding at all sizes, expanding the breathing room naturally as the viewport grows.

The app shell uses a fixed `60px` top bar in `night-950` with a hamburger drawer. The drawer slides in from the left as a `320px` panel on a `night-950 → night-800` gradient. Main content lives in `paper` below the bar.

Cards use CSS grid: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3` for feature cards; `grid-cols-2` for X-Ray answer comparison. Spacing within cards follows a loose `4-8-16-24` scale.

Breakpoints follow Tailwind's defaults: `sm` (640px), `md` (768px), `lg` (1024px). The design is mobile-first; most complexity unfolds at `lg`.

## Elevation & Depth

Lumina uses a **tonal layering** system rather than heavy shadows. Depth is primarily communicated through background color contrast (paper panels on night backgrounds, paper-2 elements on paper surfaces) and subtle box shadows.

Shadows are ambient and deep-set, using the dark navy (`rgba(8,17,58,...)`) as the shadow color rather than neutral black. This keeps shadows warm and contextual to the night-sky world.

### Shadow Vocabulary
- **Card rest** (`0 22px 44px -30px rgba(8,17,58,0.65)`): Default shadow for ItemCards and XRayCards. Deep, spread wide, heavily clipped by negative spread — creates a subtle grounding without lifting.
- **Panel rest** (`0 18px 40px -28px rgba(8,17,58,0.55)`): Slightly lighter than cards. Used for `Panel` component.
- **Button rest** (`0 8px 24px -10px rgba(8,17,58,0.6)`): Tight shadow under primary buttons, suggesting pressability.
- **Phone mockup** (`0 40px 70px -30px rgba(8,17,58,0.85)`): Heavy atmospheric shadow for hero device mockups.
- **Hover glow** (`0 0 0 2px rgba(255,255,255,0.9), 0 0 22px rgba(255,255,255,0.55)`): White ring + bloom on button hover. This is the system's primary interactive feedback.

### Named Rules
**The Navy Shadow Rule.** All ambient shadows use `rgba(8,17,58,...)` — the `night-950` color at reduced opacity. Never use `rgba(0,0,0,...)`. This keeps shadows warm and cohesive with the night sky.

**The Glow-on-Hover Rule.** Interactive elements gain a white luminous ring on hover (`box-shadow: 0 0 0 2px white, 0 0 22px white/55%`), not a color shift or scale transform. The glow feels like starlight catching an edge.

## Shapes

The system's form language is **rounded and organic**, reflecting the RPG-menu storybook world.

- **Full pill** (`border-radius: 9999px`): Buttons, badges, tabs, stat chips, progress bars, eyebrow divider lines. Everything that invites a tap is a pill.
- **Generous round** (`border-radius: 16px`): Cards, panels, accordions, answer options, X-Ray cards, dialog content. Content containers feel like parchment pages with softened corners.
- **Inner border trace** (`inset 5px, border-radius 12px, 1px border paper-line`): The `Panel` and `Dialog` components have a decorative inner border that creates a double-frame effect — like a page within a page.
- **Stamp scallop** (radial-gradient edge pattern): The `.stamp` and `.stamp-sm` classes create perforated-edge frames resembling postage stamps or event tickets. Used for illustration containers.
- **Island blob** (`border-radius: 45%`): Island nodes on the map use a soft organic blob shape, not a circle or square.

### Named Rules
**The Pill Button Rule.** Every button variant uses `border-radius: 9999px`. No square or slightly-rounded buttons exist in the system. The pill is the button.

**The Inner Frame Rule.** Large content containers (`Panel`, `Dialog`) carry a 1px `paper-line` border inset 5px from the outer edge. This double-frame detail is a Lumina signature; skip it only on small inline elements.

## Components

### Buttons
- **Shape:** Full pill (`border-radius: 9999px`), height 56px (md) / 44px (sm)
- **Primary:** `paper-2` background, `slate` text. Carries a circular icon bay at the leading edge (10px circle with `slate` background containing a gold ring for confirm, blue × for cancel). Shadow: `0 8px 24px -10px rgba(8,17,58,0.6)`.
- **Hover / Focus:** White luminous glow (`0 0 0 2px white, 0 0 22px white/55%`). Transition 200ms.
- **Ghost Light:** `white/10` background, `paper` text, 1px `paper/50` ring, backdrop blur. For use on night backgrounds.
- **Ghost Dark:** `white/60` background, `slate` text, 1px `slate/25` ring. For use on paper backgrounds.
- **Disabled:** 50% opacity, no hover shadow.

### Badges / Chips
- **Style:** Full pill, tiny (h-28px), with FourStar icon.
- **Slate tone:** `slate` background, `gold` text. Used for "Didukung AI" badges.
- **Gold tone:** `gold-soft` background, `gold-deep` text, 1px `gold-deep/30` ring.
- **Teal tone:** `teal-100` background, `teal-800` text, 1px `teal-600/30` ring.

### Cards / Containers
- **ItemCard:** Rounded 16px, `paper` background, 1px `paper-line` ring. Top section is 160px with a gradient fill (gold/violet/blue/teal tones) and decorative circles. Bottom is padded content on paper. Hover: lift -1px.
- **Panel:** Rounded 16px, `paper` background, navy ambient shadow. Inner 1px `paper-line` border inset 5px. Used for standalone content blocks.
- **XRayCard:** Rounded 16px, `paper` background. Night-gradient header bar with "X-Ray Kesalahan" title. 1px `paper-line` ring.

### Inputs / Fields
- **Style:** Rounded 12px, `paper` background, 1px `paper-line` ring, 48px height, 16px horizontal padding.
- **Focus:** Ring widens to 2px and color shifts to `gold-deep`. Transition via CSS transition.
- **Error:** Ring color shifts to `ruby`, stays 1px at rest. Error text appears below in `ruby` at 12px bold.
- **Label:** 14px bold `slate` text, 6px margin below.

### Navigation
- **Landing navbar:** Sticky, 68px tall, `night-950/55` with backdrop blur. Logo (FourStar + "Lumina") left, nav links center (hidden on mobile), auth buttons right. Links are `paper/85` text, hover to `gold`. Mobile: hamburger opens full-width dropdown on `night-950/95`.
- **App sidebar (drawer):** Slides from left, 320px wide, `night-950 → night-800` gradient. Active nav link gets `paper-2` background with `slate` text (parchment pill on dark nav). Inactive links are `paper/80` text with hover to `white/10` background.
- **Top bar:** Fixed 60px, solid `night-950`. Logo left, hamburger right.

### Signature Components

**Eyebrow:** A decorative label with thin horizontal lines and FourStar glyphs flanking uppercase tracked text. Used to introduce sections. Gold text on dark backgrounds, burnished gold on light.

**Ticker:** A full-width marquee ribbon. Dark tone: `slate` background with `paper-2` text. Light tone: `paper-2` background with `slate` text and `paper-line` borders. Items separated by FourStar glyphs. Runs continuously via CSS `animation: marquee 50s linear infinite`.

**IslandNode:** Map waypoint with four states: done (teal gradient with stars), active (gold gradient with pulse ring), locked (grey with lock icon), soon (dashed border with "?"). Shape is organic blob (`border-radius: 45%`).

**AnswerOption:** Full-width pill-shaped answer button with letter circle at the leading edge. Four states: idle (paper/paper-line), selected (gold-soft/gold-deep ring), correct (teal-100/teal-600 ring with checkmark), wrong (ruby-soft/ruby ring with ×).

**Dialog:** Native `<dialog>` element. Backdrop is `night-950/70` with backdrop blur. Content is centered 460px parchment card with inner frame border. FourStar divider between title and body. Confirm/cancel buttons at bottom.

## Do's and Don'ts

### Do:
- **Do** use `paper` or `paper-2` for all content surfaces. Dark night tones are for surrounding atmosphere only.
- **Do** place a FourStar glyph wherever a visual comma or separator is needed: between eyebrow text and its lines, between ticker items, in badge leading icons, in dialog dividers.
- **Do** use the navy shadow color `rgba(8,17,58,...)` for all ambient shadows. Match the shadow opacity to the element's elevation: 0.55–0.65 for cards, 0.6 for buttons, 0.85 for hero mockups.
- **Do** keep all buttons pill-shaped with the icon-dot bay. Even small inline buttons retain the circular icon slot.
- **Do** apply `glow-text` (blue-white text-shadow) on headline text that sits on night backgrounds.
- **Do** respect `prefers-reduced-motion: reduce` — all animations already disable via CSS. Keep this invariant.
- **Do** use the `gold` focus outline (`outline: 2px solid gold, offset 3px, border-radius 9999px`) for `:focus-visible` on all interactive elements.

### Don't:
- **Don't** introduce a second typeface. Hierarchy is weight/size/tracking/case, never font-family.
- **Don't** use neutral black (`#000`, `rgba(0,0,0,...)`) for shadows. All shadows use `night-950` as the base color.
- **Don't** use square or slightly-rounded corners on buttons. Every button is a pill.
- **Don't** place form inputs or interactive content on dark `night` backgrounds. Dark surfaces are for navigation chrome, hero sections, and atmospheric illustration — not for forms or reading.
- **Don't** use gold as a large-area fill. Gold is an accent for stars, rings, labels, and glyphs — not for card backgrounds or section fills.
- **Don't** add generic CSS gradients (linear-gradient on buttons, radial-gradient hero blurs) that don't match the established night/cloud/teal vocabulary. The system's gradients are specific: night-sky layers, teal-to-gold progress fills, item-card tone ramps.
- **Don't** replace the FourStar motif with generic icons (Lucide star, Material star_rate). The four-pointed FourStar is a brand element.
