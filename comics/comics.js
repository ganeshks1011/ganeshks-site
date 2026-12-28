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

  // Funny / Not funny vote. Counts live on the dailyfreewordgames backend;
  // the vote itself is remembered per device so it can be changed.
  // Counts live in Firestore (codevu-app), public read, increment-only
  // writes enforced by firestore.rules. The web API key is public by design.
  var VOTE_DB = 'https://firestore.googleapis.com/v1/projects/codevu-app' +
    '/databases/(default)/documents';
  var VOTE_KEY = 'AIzaSyAj4bBSTa5-luYW0cdgD4bWRQIelO1nIr4';
  var VOTE_DOC = { approve: 'approve-r2' };
  var voteWidgets = document.querySelectorAll('[data-vote]');
  var archiveCounts = document.querySelectorAll('[data-vote-count]');

  function voteKey(widget) {
    return 'comics-vote-' + widget.getAttribute('data-vote') +
      '-' + (widget.getAttribute('data-vote-version') || 'r1');
  }
  function readLocalVote(widget) {
    try {
      var raw = localStorage.getItem(voteKey(widget));
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (parsed && (parsed.vote === 'funny' || parsed.vote === 'not')) return parsed;
    } catch (e) { /* private mode */ }
    return null;
  }
  function writeLocalVote(widget, vote, synced) {
    try {
      localStorage.setItem(voteKey(widget), JSON.stringify({ vote: vote, synced: synced }));
    } catch (e) { /* private mode */ }
  }
  function resultText(counts) {
    var total = counts.funny + counts.notFunny;
    if (!total) return 'Thanks. You are the first vote.';
    var pct = Math.round((counts.funny / total) * 100);
    return 'Thanks. ' + pct + '% found it funny (' + total +
      (total === 1 ? ' vote' : ' votes') + ').';
  }
  function paintWidget(widget, counts) {
    var local = readLocalVote(widget);
    widget.querySelectorAll('[data-vote-btn]').forEach(function (btn) {
      btn.setAttribute('aria-pressed',
        String(!!local && btn.getAttribute('data-vote-btn') === local.vote));
    });
    var result = widget.querySelector('[data-vote-result]');
    if (!result) return;
    if (local && counts) result.textContent = resultText(counts);
    else if (local && !local.synced) {
      result.textContent = 'Saved on this device. Counts could not load.';
    } else if (local) result.textContent = 'Thanks for voting.';
    else result.textContent = '';
  }
  function paintArchive(votes) {
    archiveCounts.forEach(function (el) {
      var counts = votes[el.getAttribute('data-vote-count')] ||
        { funny: 0, notFunny: 0 };
      var total = counts.funny + counts.notFunny;
      el.textContent = total
        ? counts.funny + ' funny · ' + counts.notFunny + ' not'
        : 'no votes yet';
    });
  }
  function docId(slug) { return VOTE_DOC[slug] || slug; }
  function countsFrom(fields) {
    fields = fields || {};
    return {
      funny: parseInt((fields.funny || {}).integerValue || '0', 10),
      notFunny: parseInt((fields.notFunny || {}).integerValue || '0', 10)
    };
  }
  function fetchCounts() {
    return fetch(VOTE_DB + '/comicVotes?pageSize=50&key=' + VOTE_KEY)
      .then(function (res) {
        if (!res.ok) throw new Error('counts failed');
        return res.json();
      }).then(function (data) {
        var votes = {};
        (data.documents || []).forEach(function (doc) {
          var id = doc.name.split('/').pop();
          votes[id] = countsFrom(doc.fields);
        });
        // Map versioned doc ids back to slugs for the archive rows.
        Object.keys(VOTE_DOC).forEach(function (slug) {
          if (votes[VOTE_DOC[slug]]) votes[slug] = votes[VOTE_DOC[slug]];
        });
        return votes;
      });
  }
  function sendVote(widget, vote, previous) {
    var slug = widget.getAttribute('data-vote');
    var transforms = [];
    function bump(field, by) {
      transforms.push({
        fieldPath: field,
        increment: { integerValue: String(by) }
      });
    }
    if (previous !== vote) {
      if (previous === 'funny') bump('funny', -1);
      if (previous === 'not') bump('notFunny', -1);
      bump(vote === 'funny' ? 'funny' : 'notFunny', 1);
    }
    var body = {
      writes: [{
        transform: {
          document: 'projects/codevu-app/databases/(default)/documents' +
            '/comicVotes/' + docId(slug),
          fieldTransforms: transforms
        }
      }]
    };
    return fetch(VOTE_DB + ':commit?key=' + VOTE_KEY, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body)
    }).then(function (res) {
      if (!res.ok) throw new Error('vote failed');
      return fetchCounts();
    }).then(function (votes) {
      return votes[slug] || { funny: 0, notFunny: 0 };
    });
  }

  if (voteWidgets.length || archiveCounts.length) {
    voteWidgets.forEach(function (widget) { paintWidget(widget, null); });
    fetchCounts().then(function (votes) {
      paintArchive(votes);
      voteWidgets.forEach(function (widget) {
        paintWidget(widget, votes[widget.getAttribute('data-vote')] || { funny: 0, notFunny: 0 });
        var local = readLocalVote(widget);
        if (local && !local.synced) {
          sendVote(widget, local.vote, null).then(function (counts) {
            writeLocalVote(widget, local.vote, true);
            paintWidget(widget, counts);
          }).catch(function () { /* stays saved on device */ });
        }
      });
    }).catch(function () {
      voteWidgets.forEach(function (widget) { paintWidget(widget, null); });
    });

    voteWidgets.forEach(function (widget) {
      widget.querySelectorAll('[data-vote-btn]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var vote = btn.getAttribute('data-vote-btn');
          var local = readLocalVote(widget);
          var previous = local && local.synced ? local.vote : null;
          if (local && local.vote === vote && local.synced) return;
          writeLocalVote(widget, vote, false);
          paintWidget(widget, null);
          sendVote(widget, vote, previous).then(function (counts) {
            writeLocalVote(widget, vote, true);
            paintWidget(widget, counts);
          }).catch(function () {
            paintWidget(widget, null);
          });
        });
      });
    });
  }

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
