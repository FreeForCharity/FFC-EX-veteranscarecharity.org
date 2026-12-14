/* FFC static-copy fixes for veterans care charity. Loaded on every page. */
(function () {
  'use strict';

  // Keep the bottom cookie bar from covering the end of the page: pad the
  // body by the bar's height while it is visible (see site-fixes.css).
  function watchCookieBar() {
    var n = document.getElementById('ffc-cookie-notice');
    if (!n) return;
    var body = document.body;
    function sync() {
      body.style.paddingBottom = n.hidden ? '' : n.offsetHeight + 'px';
    }
    sync();
    if (window.MutationObserver) {
      new MutationObserver(sync).observe(n, { attributes: true, attributeFilter: ['hidden'] });
    }
    window.addEventListener('resize', sync);
  }

  // Policy pages are wrapped in a copy of the home page, so its menu still
  // marks "Home" as the current page. Clear that on wrapped policy pages
  // (runs before Divi clones the menu into the mobile menu).
  function clearPolicyCurrentItem() {
    if (!document.getElementById('ffc-policy-content')) return;
    var items = document.querySelectorAll(
      '.current-menu-item, .current_page_item, .current-menu-ancestor'
    );
    for (var i = 0; i < items.length; i++) {
      items[i].classList.remove('current-menu-item', 'current_page_item', 'current-menu-ancestor');
      var a = items[i].querySelector('a[aria-current]');
      if (a) a.removeAttribute('aria-current');
    }
  }

  clearPolicyCurrentItem();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', watchCookieBar);
  } else {
    watchCookieBar();
  }
})();

// Slider arrows (added by Divi after load): give the icon-only Previous/Next
// links an accessible name.
window.addEventListener('load', function () {
  setTimeout(function () {
    document.querySelectorAll('a.et-pb-arrow-prev, a.et-pb-arrow-next').forEach(function (a) {
      if (!a.getAttribute('aria-label')) {
        a.setAttribute(
          'aria-label',
          a.classList.contains('et-pb-arrow-prev') ? 'Previous slide' : 'Next slide'
        );
      }
    });
  }, 500);
});
