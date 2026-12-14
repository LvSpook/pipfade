// ==UserScript==
// @name         pipfade companion — hand the mini player to the next video
// @namespace    https://github.com/LvSpook/pipfade
// @version      1.0.0
// @description  When the video in the picture-in-picture window ends and the next one starts, the new video takes the window over instead of leaving a frozen last frame behind.
// @author       LvSpook
// @match        *://*/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

/*
 * Why this has to live in the page.
 *
 * The mini player window belongs to the browser, and the browser holds it open
 * after a video ends - deliberately, so you are not robbed of the window the
 * second a clip finishes. Only the page knows what comes next, and only the page
 * can ask a different <video> to take the window over, so pipfade (which only
 * moves windows around) cannot do this from the outside.
 *
 * The rule the browser applies: requestPictureInPicture() needs a click or a
 * keypress when nothing is in picture-in-picture yet, and needs nothing at all
 * when something already is. A hand-over always happens while the old video
 * still owns the window, so no gesture is required.
 *
 * Nothing leaves the page. No network, no storage, no globals the site can see
 * beyond one guard flag.
 */

(function () {
  'use strict';

  if (window.__pipfadeCompanion) { return; }
  window.__pipfadeCompanion = true;

  var TICK_MS = 1500;   // polling while a window is open, so a preloaded next
                        // video that was never "played" is still noticed
  var SETTLE_MS = 500;  // let the site finish pulling the next source in
  var RETRY_MS = 400;   // one hand-over at a time
  var IDLE_MS = 1200;   // how long a held video may sit stopped before another
                        // one may take the window. Players that reuse a single
                        // element pause it for a moment between items, and
                        // stealing the window in that gap would be wrong.
  var MIN_SIDE = 96;    // ignore thumbnails, preview strips and ad dots

  var busy = false;
  var pending = 0;
  var stoppedOn = null;   // the video last seen stopped, and when
  var stoppedAt = 0;

  function current() {
    try { return document.pictureInPictureElement; } catch (e) { return null; }
  }

  function playing(v) {
    return !!v && !v.paused && !v.ended && v.readyState >= 2 && v.videoWidth > 0;
  }

  // A page can pull the finished element out of the document and leave it
  // playing into the void - which keeps the window holding the last frame
  // while no listener could ever reach that element again. Never consider
  // such a video the one the window should keep.
  function detached(v) {
    return !v.isConnected;
  }

  // How much of this video the reader can actually see. A page may hold several
  // <video> elements - previews, ad slots, the real one - and the one that
  // deserves the window is the one filling the most of the screen.
  function visibleArea(v) {
    var r;
    try { r = v.getBoundingClientRect(); } catch (e) { return 0; }
    var w = Math.min(r.right, window.innerWidth) - Math.max(r.left, 0);
    var h = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
    if (w < MIN_SIDE || h < MIN_SIDE) { return 0; }
    return w * h;
  }

  function successor(except) {
    var list = document.getElementsByTagName('video');
    var pick = null;
    var best = 0;
    var spare = null;
    var sparePixels = 0;
    for (var i = 0; i < list.length; i++) {
      var v = list[i];
      if (v === except || !playing(v)) { continue; }
      var area = visibleArea(v);
      if (area > best) { best = area; pick = v; }
      // Nothing is on screen, which is normal for a page scrolled away or a tab
      // in the background. Fall back to raw picture size so a real video still
      // outranks a 1x1 tracking video.
      var pixels = v.videoWidth * v.videoHeight;
      if (area === 0 && pixels > sparePixels) { sparePixels = pixels; spare = v; }
    }
    return pick || spare;
  }

  // A video still worth keeping the window on: on the page and playing.
  // Being detached is disqualifying even though the browser will happily keep
  // playing such an element, because the page can no longer put it anywhere.
  function holding(v) {
    return playing(v) && !detached(v);
  }

  function handOver(v) {
    if (busy) { return; }
    busy = true;
    try {
      var asked = v.requestPictureInPicture();
      if (asked && typeof asked.catch === 'function') { asked.catch(function () {}); }
    } catch (e) {
      // The window closed between the check and the ask, or the site removed the
      // video. Either way there is nothing to recover from.
    }
    window.setTimeout(function () { busy = false; }, RETRY_MS);
  }

  function look() {
    var held = current();
    if (!held || holding(held)) {
      stoppedOn = null;                       // nothing to hand over
      return;
    }

    // A connected video that has merely stopped may be about to receive its
    // next source from the same player, so give it a moment before taking the
    // window away. An element the page has thrown away will never come back,
    // and a window still pointed at one is already showing a frozen frame.
    if (!detached(held)) {
      if (stoppedOn !== held) { stoppedOn = held; stoppedAt = Date.now(); return; }
      if (Date.now() - stoppedAt < IDLE_MS) { return; }
    }

    var next = successor(held);
    if (next) { handOver(next); }
  }

  function schedule() {
    if (pending) { return; }
    pending = window.setTimeout(function () {
      pending = 0;
      look();
    }, SETTLE_MS);
  }

  // Media events do not bubble, but they still travel down through the document
  // in the capture phase, so one listener sees every video on the page.
  document.addEventListener('playing', function (e) {
    var held = current();
    if (!held || e.target === held || holding(held)) { return; }
    schedule();
  }, true);

  document.addEventListener('ended', function (e) {
    if (e.target === current()) { schedule(); }
  }, true);

  // The safety net. Some sites start the next video from a source that was
  // already buffered and playing silently, which fires no event we could hear.
  window.setInterval(look, TICK_MS);
})();
