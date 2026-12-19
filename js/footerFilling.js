// footerFilling.js

// The "visits" badge in the footer (#gccount). It shows the visits that the
// old counter (hits.sh) counted until 19 December 2026, VISITS.before, plus
// the visits that GoatCounter has counted under "/" since then; the counting
// itself is in js/visitCounter.js. GoatCounter gives this number only when
// "Allow adding visitor counts on your website" is on in its settings, and it
// updates it every few hours. GoatCounter counts a visitor once in a few hours
// and leaves out bots, while hits.sh counted every page load. When the number
// does not arrive (for example because a blocker stops goatcounter.com), the
// badge stays hidden. Reading the number counts nothing, so the badge works on
// every copy of the site.
// This code has a file of its own because some blockers stop
// js/visitCounter.js by its name (EasyPrivacy has the rule /visitcounter.js,
// and NordVPN's Threat Protection stops it too). They still stop the counting,
// and the badge can show where goatcounter.com is not blocked.
(function () {
  const VISITS = {
    url: 'https://stefano7.goatcounter.com/counter/%2F.json',
    before: 2021  // hits.sh total on 19 December 2026, read on hits.sh/stefanolambiase.github.io
  };

  const badge = document.getElementById('gccount');
  if (!badge || !window.fetch) return;

  fetch(VISITS.url)
    .then(response => {
      // Before the first visit is counted, GoatCounter answers 404 with a count of 0.
      if (!response.ok && response.status !== 404) {
        throw new Error('GoatCounter visitor count: ' + response.status);
      }
      return response.json();
    })
    .then(data => {
      // GoatCounter writes the number with separators, such as "1,234".
      const counted = parseInt(String(data.count).replace(/\D/g, ''), 10);
      if (isNaN(counted)) throw new Error('GoatCounter visitor count: no number');
      badge.querySelector('.visit-badge-value').textContent = (VISITS.before + counted).toLocaleString('en-US');
      badge.hidden = false;
    })
    .catch(() => {
      // Nothing to do: no badge is better than a wrong number.
    });
})();
