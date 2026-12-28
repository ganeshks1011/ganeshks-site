// Comics reader: extra line toggle, copy link, share, keyboard, random.
(function () {
  'use strict';

  var extraButton = document.querySelector('[data-extra-button]');
  var extraLine = document.querySelector('[data-extra-line]');
  if (extraButton && extraLine) {
    extraButton.addEventListener('click', function () {
      var open = extraLine.hidden;
      extraLine.hidden = !open;
      extraButton.setAttribute('aria-expanded', String(open));
      extraButton.textContent = open ? 'Hide the extra line' : 'Show the extra line';
      try { localStorage.setItem('comics-extra-seen', '1'); } catch (e) { /* private mode */ }
      var hint = document.querySelector('[data-extra-hint]');
      if (hint) hint.hidden = true;
    });
    try {
      if (localStorage.getItem('comics-extra-seen')) {
        var seenHint = document.querySelector('[data-extra-hint]');
        if (seenHint) seenHint.hidden = true;
      }
    } catch (e) { /* private mode */ }
  }

  function flash(button, text) {
    var old = button.textContent;
    button.textContent = text;
    setTimeout(function () { button.textContent = old; }, 2000);
  }

  var copyButton = document.querySelector('[data-copy-link]');
  if (copyButton) {
    copyButton.addEventListener('click', function () {
      var url = copyButton.getAttribute('data-copy-link');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(
          function () { flash(copyButton, 'Link copied.'); },
          function () { flash(copyButton, 'Copy failed.'); }
        );
      } else {
        flash(copyButton, 'Copy failed.');
      }
    });
  }

  var shareButton = document.querySelector('[data-share]');
  if (shareButton) {
    if (!navigator.share) shareButton.hidden = true;
    shareButton.addEventListener('click', function () {
      navigator.share({
        title: shareButton.getAttribute('data-share-title'),
        url: shareButton.getAttribute('data-share')
      }).catch(function () { /* reader closed the sheet */ });
    });
  }

  document.querySelectorAll('[data-random]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      var list = JSON.parse(link.getAttribute('data-random'));
      var here = window.location.pathname.split('/').pop().replace(/\.html$/, '');
      var choices = list.filter(function (slug) { return slug !== here; });
      if (!choices.length) return;
      event.preventDefault();
      var pick = choices[Math.floor(Math.random() * choices.length)];
      var prefix = link.getAttribute('data-random-prefix') || '';
      window.location.href = prefix + pick;
    });
  });

  document.addEventListener('keydown', function (event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    var tag = (event.target && event.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    var map = { ArrowLeft: 'data-prev', ArrowRight: 'data-next', r: 'data-random-key', a: 'data-archive-key' };
    var attr = map[event.key] || map[event.key.toLowerCase()];
    if (!attr) return;
    var target = document.querySelector('[' + attr + ']');
    if (target) target.click();
  });
})();
