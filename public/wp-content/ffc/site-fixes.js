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

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', watchCookieBar);
  } else {
    watchCookieBar();
  }
})();
