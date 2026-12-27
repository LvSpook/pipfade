# Changelog

All notable changes to pipfade are recorded here. The project follows
[Semantic Versioning](https://semver.org/).

## What's New in v1.5.13

While a fullscreen game is in front, pipfade now leaves the desktop alone.

- **The periodic sweep waits out fullscreen play.** Every few seconds pipfade
  used to re-scan every window on the desktop and re-check the player z-order.
  With a mini player open during a game that showed up as hitching. If the
  foreground window fills its monitor, the sweep now defers: raises, snaps and
  repaints stay pending and run together the moment you leave the game.

## What's New in v1.5.12

Start with Windows, take three: plain and readable.

- **The Startup entry is a tiny readable pointer-chaser.** The previous
  entry embedded its search as an encoded command. Antivirus treats exactly
  that shape - hidden launcher, encoded payload - as malware and blocked
  the file outright. The entry is now a plain script a human can read at a
  glance: it reads a one-line pointer kept beside the app and starts
  pipfade.ps1 by path. No encoding, no AppData helper to be swept away - and
  the entry itself is built line by line, after a generation bug folded it
  into one mangled string that Windows Script Host refused to parse. (The
  pointer design first shipped briefly as 1.5.11, which had that bug and
  never reached a release.)

## What's New in v1.5.10

Start with Windows works even when a cleaner sweeps AppData.

- **The Startup entry no longer depends on a helper file.** The entry used
  to point at a small locator script stored under %LOCALAPPDATA%\pipfade.
  On machines where a cleaner periodically empties files there, the entry
  survived but the locator did not, so sign-in fired at nothing and pipfade
  never appeared. The entry now carries the search itself - last-known
  folder first, then the usual homes, then a bounded drive search - so
  there is no helper left to lose. Existing setups heal automatically on
  the next launch.

## What's New in v1.5.9

Start with Windows no longer quietly turns itself off.

- **The Start with Windows choice is saved, and the entry rebuilds itself.**
  Whether pipfade joined you at sign-in used to be nothing more than whether
  its Startup files happened to still be there. If anything removed them -
  a cleaner, a copy of the folder to another machine, the move that created
  this project - the choice silently became "off" and nothing put it back.
  The choice is now saved in the settings like every other one, and every
  launch re-checks the Startup entry and locator, rebuilding either that
  could not be found. A settings file from before the choice was saved is
  adopted if its entry still exists, so nobody has to switch it on again.

## What's New in v1.5.8

A player that opens black paints once the video is actually on screen.

- **The black-player repaint now waits for the video.** The repaint added in
  v1.5.6 fired the instant a player appeared - on a first PiP creation that
  can be before Chromium has presented the first frame, so the erase painted
  black and nothing followed. A newly adopted player now also gets repaints
  a short moment and a longer moment after adoption, once the first frame
  and the final size have settled. Still once per player, never during a
  slider drag.

## What's New in v1.5.7

A fullscreen game keeps its focus, and the mini player waits its turn.

- **The player no longer raises itself over a fullscreen app.** v1.5.6 kept a
  covered player in front of a fullscreen game, but the game read each raise as
  a cue to surrender focus — and then stopped accepting input, so the video
  won the screen and the game lost the keyboard. The covered-check now leaves
  a player under a fullscreen foreground app alone: no raise, no focus loss.
  The moment that app stops being fullscreen or stops being foreground, the
  player comes back in front as before. Borderless-windowed games fill their
  monitor too and are treated the same way.

## What's New in v1.5.6

A player that opens black now paints, and playing a game alongside one costs less.

- **A black mini player paints on its own.** A Chromium PiP surface that was
  invalidated without a following paint stayed on its last frame — black where
  no frame had been presented, and with the old video's title still showing
  where a new one had been set — until fullscreen and back forced the redraw.
  A player now gets one full repaint when pipfade first adopts it, and again
  when fading is removed, so the new frame and title appear on their own.
- **Switching apps no longer fights your game.** Every foreground change used
  to raise every player unconditionally, re-asserting z-order over a fullscreen
  game on each alt-tab. A switch now just schedules a look a quarter-second
  later, and a player is only raised when something is actually covering it.
  The switch signal itself is also coalesced in the hook, to at most
  one flag per half second, instead of waking a pass per switch. (v1.5.7
  refined this further: a fullscreen foreground app is not raised over at
  all, because the raise itself cost it focus.)
- **Other windows' moves no longer wake the loop.** The move hook fires for
  every window on the desktop — the tray clock repainting, a caret blinking, a
  video resurfacing — and each one used to cost a full pass that then found
  the window was never a player. The hook now drops non-player moves itself,
  keeping only windows that pass the player test or are already tracked, so
  during a game with overlays and a browser both busy there is no steady drip
  of wasted passes competing with the game's frames.

## What's New in v1.5.5

Start with Windows now survives moving the pipfade folder.

- **The startup entry no longer stores the folder path.** It runs a small
  locator kept at `%LOCALAPPDATA%\pipfade\start.ps1`, which first tries the
  folder pipfade was last launched from, then searches Desktop, Documents,
  Downloads, OneDrive, your user folder and fixed drives for `pipfade.ps1`.
  Move the folder - or the whole drive - and login still finds it.
- **Every launch refreshes the locator.** The remembered path is rewritten on
  start, so after the first manual launch from a new spot login goes straight
  there with no search.
- **Old absolute-path entries repair themselves.** A startup entry left over
  from an earlier version is rewritten the next time pipfade starts.

## What's New in v1.5.4

Popping the video back out no longer brings the mini player back invisible.

- **A hidden player comes back where you can see it.** Hiding works by parking the
  window past every monitor rather than hiding it, so the browser can still end the
  session itself - that part was right. But the browser reuses the same window for
  the next video, and it still believed the window sat where it used to: the new
  mini player opened at the parking spot, running and audible and off every screen,
  with no key press able to reach it. The park is now given back the moment the
  browser ends a session, and again if a window shows up anywhere off the desktop,
  so what comes back is an ordinary player at the rect you last had it at.
- **Hiding and unhiding in one session is untouched.** The player you hid is still
  parked exactly as before; only a park whose session is over is released.

## What's New in v1.5.3

Automatic snapping lands at the end of the drag, and opening the panel from the
tray works again.

- **Snapping is now immediate.** It used to be two waits stacked on each other: a
  260ms deadline armed by the move hook, then a second quiet period inside the
  sweep, which together took about half a second after the hand stopped. It is one
  deadline of 120ms now, acted on by the very pass that sees it come due, so the
  window clicks into the edge roughly 150ms after the drag ends - fast enough to
  read as the gesture completing rather than as a correction arriving late.
- **A drag is only ever acted on for the window that was dragged.** The move hook
  reports every window that changes position, and it used to keep only the last
  one, so a playing video or the tray clock repainting straight after a drag could
  take the place of the player that actually moved. It now reports the whole batch
  and the snap is tied to the handle whose drag armed it.
- **A window re-asserting its own position is not a drag.** Chromium rewrites its
  window rect while a video plays, which raised the event endlessly; a location
  change that leaves the rect unchanged no longer pushes the deadline out, or a
  player nobody was touching could never settle.
- **Double-clicking the tray icon opens the panel again.** The nudge-step row
  subscribed to a callback that is a plain delegate field rather than an event, so
  building the panel threw an error dialog. It worked when the panel was opened by
  hotkey only because the window was already built; the tray builds it on demand,
  which is why that was the path that showed the fault.

## What's New in v1.5.2

The nudge step is yours to set.

- **Step per arrow press.** `Ctrl+Alt+M` used to move a player one pixel and ten with
  Shift, hard-coded. There is now a row on the Controls tab that takes anything from
  one to a hundred pixels, and Shift stays ten presses at once. One is still the
  default: a nudge is a correction too small for the mouse, and the large sizes are
  there for the times one press should cross a gap rather than trim an edge.
- **The status line says what the step is.** Arming the arrows reports both numbers,
  so there is no guessing whether Shift is going to multiply what is on screen.
- **Stored like every other setting.** The step lives in the config file, travels with
  a preset, and is clamped on load, so an old preset without one keeps working and a
  hand-edited file cannot make one keypress throw a player across the desktop.
- The row sits between **Snap to edges when moved** and **Apply when a player opens**,
  in the same column as the switches, with the buttons ending where a switch's pill
  ends. It is a number with two buttons rather than a text box: the range is small,
  and typing a two-digit number into a settings window is more work than clicking.

## What's New in v1.5.1

A remembered size now fits the video it is shown on.

- **The thin black bar at the top of a mini player is gone.** It was never a stray
  window or a bad save: Chromium letterboxes the picture when the window's shape
  does not match the video's, and a remembered width and height from a different
  video produced exactly that. Brave already opens a new player at the video's own
  proportions, so the shape is now taken from the player and only the size comes
  from what you saved.
- **The size you saved is still the size you get.** The saved area is kept and the
  sides are solved from the video's shape, so a 600x337 window from a widescreen
  video comes back around 519x389 for a 4:3 one — the same amount of desktop, in the
  right proportions. Nothing jumps a third larger, as it did when the first version
  kept the width instead.
- **Snapping is unchanged in the new proportions.** A re-shaped player still lands
  flush against an edge or corner, still with the two-pixel overhang, and still with
  no drift on a second snap. A player wider than the screen, or taller than it, is
  clamped so it stays reachable.

## What's New in v1.5.0

The picture now reaches the edge it is snapped to.

### No more sliver

- **Snapping was leaving a hairline of desktop along the edge it snapped to.**
  The window itself landed exactly where it was asked to; the gap was inside it.
  Chromium draws a two-pixel line of its own chrome inside every edge of a mini
  player, and from outside the window there is nothing to paint over it. A player
  snapped to an edge is now placed those two pixels past the screen edge, so the
  line sits off-screen and the picture meets the border. Chromium's window has no
  resize border and its DWM frame bounds match the window rect exactly, so hiding
  the overhang costs nothing visible.
- **The overhang is applied at 150% scaling too.** On a scaled display the window
  manager rounds rects to whole physical pixels, and a position worked out in this
  process's own (scaled) units lands up to a pixel off. Snapping now measures and
  places in physical pixels, with the scale read from the window itself rather
  than asked for, so the same code is right at 100%, 125%, 150% and 200%.
- **Only the outer edge of the desktop is bled.** An edge shared with a second
  monitor has another screen beside it; pushing the window across would leave the
  sliver on this screen and hang the overhang over the neighbour.
- **Restoring a remembered position, and holding a locked frame, both re-apply
  the overhang.** A saved rect records where the window sits on screen, which is
  two pixels shy of the border by design, so putting it back and stopping there
  would undo the fix. A player restored to the middle of the screen is still left
  exactly where it was put.

## What's New in v1.4.3

Notes that were true of an older build, and are now true of this one.

- The header comment in `pipfade.ps1` and the note at the point where it picks up
  already-open players both said the backstop sweep ran every second. It has run
  every three seconds since the loop was reworked to sit on the message queue
  instead of waking on a timer. Nothing about the behaviour changed; the comment
  was just wrong, and is the sort of thing someone reads when they are trying to
  work out why a player took a moment to be picked up.
- The project notes said the default opacity was 205 of 255. It is 255 — pipfade
  leaves a new player exactly as it found it until you choose a level.

## What's New in v1.4.2

Three things that were quietly wrong, and one that was missing.

### The frame stays hidden when it is hidden

- **Hiding a player while automatic snapping was on used to make it flash
  back** in the top-left corner a second later. A hidden player is parked past
  every monitor, where it is still a normal, visible window — so the snap pass
  measured a gap of thirty-two thousand pixels to the left edge, decided the
  player was pressed against it, and helpfully moved it into the corner. Parked
  players are no longer treated as players, and a window that is not on a monitor
  at all is never snapped.

### The taskbar no longer draws over the frame

- **A player sitting against the bottom of the screen was covered by the
  taskbar** along its lower edge, and stayed that way. The check that decides
  whether a player has been covered only looked at the middle of the window, so
  a taskbar clipping ten pixels off the bottom read as "nothing in front of it".
  Any overlap worth the name now counts, which is what brings the frame back.

### Open in the tray

- **New switch: "Open in the tray".** With it on, launching pipfade leaves the
  settings window closed and the app sitting in the tray, ready. The panel is
  still one click away from the tray icon, the `Ctrl+Alt+P` binding, or the
  hover bar, and the switch takes effect on the next launch rather than
  closing the window it was just switched in.

### Smaller

- The Controls tab carries ten switches now, so the rows sit at 23px instead of
  28px and every one still fits without a scrollbar.

## What's New in v1.4.1

A bottom that means the bottom.

### Snapping

- **A player snapped to the bottom now sits on the bottom edge of the screen**,
  instead of stopping at the top of the taskbar. The earlier version measured the work
  area, which left a strip of desktop under the picture and made "snap to the bottom"
  mean "snap to just above the taskbar". The screen edge is what was asked for.
- **The taskbar is not lost.** It is an ordinary window, so a player sitting over it
  hides it only while the player is there; move the player away and the taskbar
  returns. Nothing needs to be turned off to get it back.
- **Side and corner snaps are unchanged**: the whole screen and the work area agree
  everywhere except where the taskbar is, so a left, right or top snap lands exactly
  where it did before.

## What's New in v1.4.0

A frame you can place to the pixel, and a mini player that follows the playlist.

### Nudge and snap

- **Nudge.** `Ctrl+Alt+M` gives the arrow keys to the player for four seconds. Tap for
  a single pixel, hold to repeat, hold Shift to move ten at a time. The window lets go
  on its own, so the arrows always come back and nothing stays hijacked.
- **Snap.** `Ctrl+Alt+S` puts the player flush against the nearest side of its monitor,
  and against two sides at once when it is near a corner. It measures the work area
  rather than the whole screen, so "bottom" means the top of the taskbar and not
  underneath it.
- **Snap to edges when moved** on the Controls tab makes the same thing happen by
  itself: a player dragged to rest near an edge comes to rest against it. A player left
  in the middle of the screen is not touched, because a window that moves on its own is
  worse than one that is a few pixels off. The switch is off until you ask for it:
  snapping changes where a window ends up, so it is never the default.

### The companion userscript

- **`pipfade-companion.user.js`** hands the mini player from a finished video to the
  next one. The window belongs to the browser and only the page knows which `<video>`
  is playing next, so this part cannot live in the app. It is a separate, optional
  file: install it with Violentmonkey or Tampermonkey and it works alongside pipfade
  without pipfade knowing it exists.
- It never steals a window from a video that is still playing, gives a player that
  reuses one element between items a one-second grace period, and needs no keypress.

### Smaller things

- Fifteen hotkeys, two more than before, both rebindable on the Hotkeys tab like the
  rest.
- The Controls tab gained a ninth switch, and every row above it moved up to make room
  without clipping.

## What's New in v1.3.0

A hidden player that stays a player.

### Hide and show

- **Hiding no longer strands an empty frame.** The mini player window belongs to
  the browser, and the browser ends it by itself when the video leaves
  picture-in-picture - "back to tab", or restore full size. A window taken off
  screen with the usual hide call looks exactly the same whether its session is
  still running or already finished, so pressing show afterwards could not tell
  the difference and put a dead window back on the desktop: a frozen picture that
  would not close. Hiding now parks the window past the edge of every monitor
  instead, which leaves Chromium free to end the session properly, and a player
  whose session ended while it was away is closed rather than shown.
- **Quitting gives the player back**, and a window the browser has finished with
  is cleaned up instead of being left invisible in the process.

## What's New in v1.2.0

A size that remembers what the video looks like, and a quiet word when there is
a newer version.

### Size and position

- **A remembered size no longer forces an old shape onto a new video.** The
  window belongs to the browser, and the browser shapes it to the video it is
  showing, so a rect saved from a wide video applied to a tall one left black
  bars down the sides. Position is still restored every time; the size is only
  applied when the shapes agree to within 2%, and otherwise the player keeps its
  own proportions and is centred on the spot you left it.
- **A restored window cannot land off the screen.** Centring a window that grew
  past the edge the old one sat against could hang it a hundred pixels outside
  the desktop, so the result is pulled back inside the virtual screen.

### The update notice

- **A row at the bottom of the panel says when there is a newer version**, with a
  Download link that opens the release page — the notes first, then the archive.
  The row only exists when there is news; when you are current it is not there at
  all, and neither is the space it would have taken.
- **One check per launch, and nothing else.** A single read-only request for the
  latest release tag, off the main thread, with an eight-second timeout. Nothing
  is downloaded, nothing is installed, and a failure — offline, GitHub down, rate
  limited — says nothing at all. The app makes no other network request.

## What's New in v1.1.0

The bar became pressable, the panel stopped moving, and leaving the app running
stopped costing anything.

### The hover bar

- **Every pixel answers the mouse.** A per-pixel layered window passes the mouse
  through whatever it leaves transparent, and the bar only painted its controls -
  so the gaps between them dropped your press onto the video, which in a mini
  player toggles playback. A near miss felt like the wrong button. The whole body
  of the bar is a target now, and the four icon columns are contiguous for the
  full height of the bar instead of 24px boxes whose slack overlapped.
- **It stays above the player.** The bar was placed once and left in the topmost
  band, so raising the player buried it: still visible on screen, no longer
  clickable, until it was hidden and shown again. It now puts itself back above
  the player whenever the player is raised over it.
- **Almost no idle cost.** The resident loop used to wake four times a second to
  decide that nothing had happened, and the message check answered "input" from
  flags a dispatched message had already consumed, so it came back early nearly
  every time. The wait is one native call now, a peek decides whether a message is
  real, the pointer watch reports only arrivals and departures, and the backstop
  sweep runs every three seconds. 107 of 120 measured seconds sit at exactly zero
  CPU; the average over the whole run is under 0.7% of one core.

### The panel

- **One fixed size.** 360×470, and it stays there, so nothing moves under the
  pointer between visits. A binding or a preset name too wide for its box shows the
  rest of itself in a tip when you hover over it.
- **The tray menu is dark**, so it does not arrive as a scrap of the light system
  theme on a dark taskbar.

### Honest limits

- The frame lock cannot stop another program moving its own window. It puts the
  player back the moment it moves.

## What's New in v1.0.0

The first release. Everything below is what that means in practice.

### The mini player

- **Opacity from Windows itself.** The mini player is a native window, not a web
  page, so it is faded with a layered-window attribute rather than by styling
  anything. Any level from 16% to solid.
- **Automatic on open.** A saved level is applied to every new player the moment it
  appears, and to players that were already open when pipfade started.
- **Remembers size and position.** Each player has its own saved geometry, so two
  players at once are two separate layouts.
- **Frame lock.** Holds the player where it is and puts it back if something moves
  it. Per window, so one player can be locked while the other is free.
- **Click-through.** Clicks pass through the player to the window behind it.

### The interface

- **Three-tab panel.** Controls, Hotkeys and Presets, in one small monochrome
  window with no title bar.
- **Resizable.** Grab any edge or corner. The size and position are remembered, and
  the contents keep a readable column in the middle instead of stretching a label
  and its switch to opposite sides of a very wide window.
- **Type an exact percentage.** Click the big number in the panel, or the percentage
  on the hover bar, and type the value you want.
- **Thirteen rebindable hotkeys**, recorded by pressing the combination rather than
  typing its name.
- **Four presets**, each holding every setting the panel can change and each with an
  optional shortcut.
- **Hover bar.** Percentage, slider and four buttons inside the player, fading in
  when you point at it and never taking focus.

### Living on the desktop

- **Tray icon** that survives an Explorer restart.
- **Own taskbar button and icon**, rather than being folded into the PowerShell one.
- **Starts with Windows**, with no console flash.
- **Remembers the panel's own size and position**, clamped to the screen so it can
  never reopen somewhere unreachable.
- **Escape closes the panel**, and it comes back where you left it.

### Honest limits

- The frame lock cannot stop another program moving its own window. It puts the
  player back the moment it moves.
- A game in exclusive fullscreen cannot be drawn over by any normal window.
- Keypad digits cannot take Shift while NumLock is on, because Windows turns that
  into the arrow key first. The recorder refuses the combination instead of storing
  one that would never fire.
- Windows only.
