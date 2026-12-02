# PRODUCT.md

> Written for the docs/README work on this repository. Every statement below is
> inferred from the code in `pipfade.ps1` and from the existing `README.md`,
> not from an interview. Anything I could not verify is marked **assumption**.

## What it is

pipfade makes the picture-in-picture ("mini player") window of Brave, Chrome and
Edge translucent on Windows. It also remembers each player's size and position,
reapplies the saved opacity whenever a player opens, keeps the player above
fullscreen apps, and adds a hover control bar inside the player.

## Why it exists

The mini player is a native OS window (`Chrome_WidgetWin_1`), not a web page, so
no browser extension or userscript can restyle it — they only reach web content.
pipfade works from the Windows side instead: `WS_EX_LAYERED` plus
`SetLayeredWindowAttributes`, driven from a single PowerShell script.

## Who it is for

One person, realistically: someone who watches video in a floating window while
working, and finds a solid black rectangle in the corner of the screen
distracting. **Assumption:** the audience is Windows users who are comfortable
running a script, not a mass-market installer audience.

## Product truths (verified in code)

- Ships as plain PowerShell 5.1+ with no installer, no dependencies, no account.
- Single instance (global mutex); one tray icon; one settings file next to the
  script (`pipfade.config.json`).
- Detection is event-driven (`SetWinEventHook`), with a three-second sweep as a
  backstop. It never touches ordinary browser windows or its own windows.
- Defaults: opacity 255/255 (fully solid until you choose otherwise), remember
  geometry on, apply on open on, always on
  top on, hover controls on, hide key toggles, frame lock off, automatic snapping
  off, open in the tray off.
- Minimum opacity 40/255 (~16%) on purpose: an invisible window cannot be
  grabbed again.
- 15 configurable hotkeys, all Ctrl+Alt based, plus four preset slots.
- A frame lock exists, and is honest about its limits: it puts a moved window
  back rather than preventing the move.
- Nudging is a setting, not a constant: one arrow press moves the player by a
  user-chosen 1-100 pixels, and Shift multiplies that by ten. The default stays at
  one because the point of a nudge is a correction smaller than the pointer can
  make; the larger steps exist for crossing a gap without a hundred presses.
- Snapping measures the monitor, not the work area, so "flush to the bottom"
  means the bottom of the screen even with a taskbar on it.
- Automatic snapping lands as the drag ends rather than on the next sweep: the
  window is placed about a seventh of a second after the hand stops.
- A snapped edge is set two physical pixels past the screen. Chromium paints two
  pixels of its own chrome inside every edge of the player and nothing outside the
  window can cover them, so the picture only reaches the border if that line falls
  off-screen. The overhang is skipped on an edge shared with another monitor, and
  is measured in physical pixels so a scaled display gets the same two.
- A hidden player is parked past every monitor rather than hidden with
  `ShowWindow`, because the browser ends a picture-in-picture session by
  destroying its own window and cannot do that for a window it believes is gone.
- A park is therefore only ever held for the session that made it. The browser
  reuses one window for every mini player it opens, so a park outlives its session
  unless it is given back: the next video would open at the parking spot, off every
  monitor, playing and unreachable. The record is dropped when the browser hides a
  parked window and when one shows up anywhere off the desktop, and the window is
  returned to the rect it was parked from at the same time.
- The optional companion userscript (`pipfade-companion.user.js`) is the one
  piece that runs inside the page: the window belongs to the browser, so only the
  page can hand it to a different `<video>`.

## Constraints that shape the interface

- The app's own UI is monochrome by design: near-black surface, white text,
  emphasis from brightness and weight. It must never compete with the video.
- Windows only. WinForms + GDI+ drawing; no web UI in the product itself.
- The hover bar is a per-pixel layered window, so it has no child controls.
- A remembered size is an area, not a width and a height. The window belongs to
  the browser, which sizes a new player to the video it is showing; applying a
  saved height to a differently shaped video is what left black bars around the
  picture. So the saved area is kept and the sides are solved from the shape the
  player already has. A player at a different shape covers about as much desktop
  as before, in the proportions the video actually has.

## Surfaces in this repository

| Surface | Mode | Notes |
| --- | --- | --- |
| `README.md` | Read | The front door on GitHub; house style shared with the author's other repos |
| `docs/index.html` | Read | Static project page on GitHub Pages |
| `pipfade.ps1` panel | Operate | Settings UI, drawn in GDI+ |
| `pipfade.ps1` hover bar | Operate | In-player control strip |
| `pipfade-companion.user.js` | Operate, optional | Runs inside the page in Tampermonkey or Violentmonkey; the only part of the project that can reach web content |

## Voice

Plain, specific, and honest about limits. British spelling in the app UI and
docs ("monochrome", "colour", "minimise"). No marketing superlatives; prefer
"here is what it does and what it cannot do".
