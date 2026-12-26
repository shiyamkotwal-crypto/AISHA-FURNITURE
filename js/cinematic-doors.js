/**
 * Aisha Furniture & Electronics - Ultra-Premium 3D Cinematic Double Doors
 * Orchestrates physical 3D door rotation, camera dolly track, and showroom reveal.
 */

(function () {
  'use strict';

  var STORAGE_KEY = 'aisha_cinematic_doors_seen';

  function initCinematicDoors() {
    var overlay = document.getElementById('cinematicDoorsOverlay');
    if (!overlay) return;

    var urlParams = new URLSearchParams(window.location.search);
    var forceIntro = urlParams.get('intro') === '1' || urlParams.get('intro') === 'true' || window.location.hash === '#intro';

    var seen = false;
    try {
      seen = Boolean(window.sessionStorage && window.sessionStorage.getItem(STORAGE_KEY));
    } catch (err) {}

    // If already seen in this session and not forced, dismiss immediately without flashing
    if (!forceIntro && (seen || document.documentElement.classList.contains('doors-already-seen'))) {
      document.documentElement.classList.add('doors-already-seen');
      overlay.classList.add('is-dismissed');
      overlay.style.display = 'none';
      return;
    }

    // Lock page scroll during intro
    document.body.classList.add('doors-intro-active');

    var exploreBtn = document.getElementById('doorsExploreBtn');
    var skipBtn = document.getElementById('doorsSkipBtn');
    var isDismissed = false;

    function dismissDoors(e) {
      if (e) {
        if (e.preventDefault) e.preventDefault();
        if (e.stopPropagation) e.stopPropagation();
      }
      if (isDismissed) return;
      isDismissed = true;

      // Mark seen in session
      try {
        sessionStorage.setItem(STORAGE_KEY, 'true');
      } catch (err) {}

      overlay.classList.add('is-dismissed');
      document.body.classList.remove('doors-intro-active');

      setTimeout(function () {
        overlay.style.display = 'none';
      }, 900);
    }

    if (exploreBtn) {
      exploreBtn.addEventListener('click', dismissDoors);
    }

    if (skipBtn) {
      skipBtn.addEventListener('click', dismissDoors);
    }

    // Clicking anywhere on showroom background after doors are open also enters
    overlay.addEventListener('click', function (e) {
      if (overlay.classList.contains('doors-opened')) {
        if (e.target && (e.target.closest('.door-leaf') || e.target.closest('.doors-brand-hero') || e.target.closest('.doors-skip-btn'))) {
          return;
        }
        dismissDoors();
      }
    });

    // Keyboard navigation (Escape / Enter / Space to enter)
    document.addEventListener('keydown', function (e) {
      if (!isDismissed && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) {
        dismissDoors();
      }
    });

    // Sequence timing: Hold closed momentarily, then swing open majestically
    var openTimer = setTimeout(function () {
      overlay.classList.add('doors-opened');
    }, 700);

    // Expose programmatic replay helper
    window.replayAishaDoorsIntro = function () {
      isDismissed = false;
      document.documentElement.classList.remove('doors-already-seen');
      overlay.style.display = 'block';
      overlay.classList.remove('is-dismissed');
      overlay.classList.remove('doors-opened');
      document.body.classList.add('doors-intro-active');
      clearTimeout(openTimer);
      setTimeout(function () {
        overlay.classList.add('doors-opened');
      }, 500);
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCinematicDoors);
  } else {
    initCinematicDoors();
  }
})();

