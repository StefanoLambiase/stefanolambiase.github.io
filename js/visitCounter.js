// visitCounter.js

// Visit counter with GoatCounter (https://www.goatcounter.com), the same as
// on the BARD site. GoatCounter uses no cookies and keeps no personal data.
// It counts only on the published site (COUNTER.host), so local copies and
// checks send nothing. A visit counts once under "/" when the page opens, and
// each tab of the menu counts once when it opens, under "/#" and the id of its
// panel (for example "/#publications-wip" for Papers). The sub-tabs of Beyond
// Work, the cards and the links inside a tab do not count.
// The counts are on the dashboard of the GoatCounter account in
// COUNTER.endpoint (https://stefano7.goatcounter.com, after signing in),
// together with the BARD site: the pages of this site are the ones that do not
// start with /bard-theory-site.
// To leave out your own visits, open the site once with #toggle-goatcounter at
// the end of its address, in each browser you use. Doing so again turns
// counting back on.
// count.v5.js is a fixed version of GoatCounter's script: the browser runs it
// only if it matches the integrity hash.
//
// The "visits" badge in the footer is filled by js/footerFilling.js, a file
// of its own: some blockers stop this file by its name, and the badge counts
// nothing.
(function () {
  const COUNTER = {
    host: 'stefanolambiase.github.io',
    endpoint: 'https://stefano7.goatcounter.com/count',
    script: 'https://gc.zgo.at/count.v5.js',
    integrity: 'sha384-atnOLvQb9t+jTSipvd75X2yginT4PjVbqDdlJAmxMm+wYElFmeR6EmLP5bYeoRVQ'
  };

  if (window.location.hostname !== COUNTER.host) return;

  const basePath = window.location.pathname.replace(/index\.html$/, '');
  const waiting = [];   // Counts made before GoatCounter's script is ready.
  let lastView = null;  // The view counted last: the same view never counts twice in a row.
  let referrer = document.referrer;

  function count(view, title) {
    try {
      if (view === lastView) return;
      lastView = view;
      const hit = { path: basePath + (view ? '#' + view : ''), title: title, referrer: referrer };
      // After the first count, the site itself is the referrer of the next ones.
      referrer = window.location.origin + basePath;
      const gc = window.goatcounter;
      if (gc && gc.count) {
        gc.count(hit);
      } else {
        waiting.push(hit);
      }
    } catch (e) {
      // The counter must never break the page.
    }
  }

  // With no_onload, GoatCounter's script counts nothing by itself: this file
  // tells it what to count.
  window.goatcounter = { no_onload: true };
  const script = document.createElement('script');
  script.async = true;
  script.src = COUNTER.script;
  script.crossOrigin = 'anonymous';
  script.integrity = COUNTER.integrity;
  script.dataset.goatcounter = COUNTER.endpoint;
  script.onload = function () {
    waiting.splice(0).forEach(hit => {
      try {
        window.goatcounter.count(hit);
      } catch (e) {
        // Nothing to do: this count is lost.
      }
    });
  };
  document.head.appendChild(script);

  // The visit, when the page opens.
  count('', document.title);

  // The tabs of the menu (#content-tabs). Bootstrap fires the jQuery event
  // shown.bs.tab when a tab opens. The sub-tabs of Beyond Work are not in
  // #content-tabs, so they do not count.
  if (window.jQuery) {
    window.jQuery(document).on('shown.bs.tab', '#content-tabs a', function () {
      count((this.getAttribute('href') || '').replace(/^#/, ''), this.textContent.trim());
    });
  }

  // The note on the counter in the footer, shown only on the published site.
  const note = document.getElementById('gcnote');
  if (note) note.hidden = false;
})();
