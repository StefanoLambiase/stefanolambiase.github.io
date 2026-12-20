// footerFilling.js

// The "visits" badge in the footer (#gccount). It shows the visits that the
// old counter (hits.sh) counted until 19 December 2026, VISITS.before, plus
// the visits that GoatCounter has counted under "/" since then; the counting
// itself is in js/visitCounter.js. GoatCounter counts a visitor once in a few
// hours and leaves out bots, while hits.sh counted every page load.
//
// The badge reads GoatCounter's number from two places:
// - VISITS.copy, a copy of the number on this site (jsons/visits.json). The
//   workflow .github/workflows/pages.yml writes it when it publishes the site,
//   i.e., at every push and every six hours, so it can be a few hours old. It
//   is not in the repository, so the badge reads it only on the published site
//   (VISITS.host): local copies do not have it. Since it comes from the site
//   itself, it arrives also where a blocker stops goatcounter.com (for example
//   NordVPN's Threat Protection on the Mac mini).
// - VISITS.live, GoatCounter itself. It gives the number only when "Allow
//   adding visitor counts on your website" is on in its settings, and it
//   updates it every few hours.
// The badge shows the first number that arrives. When a larger one arrives
// later (usually the live one, newer than the copy), the badge counts up to it
// as soon as it is on screen. When no number arrives, the badge stays hidden:
// no badge is better than a wrong number. Reading the number counts nothing,
// so blockers still stop the counting.
// This code has a file of its own because some blockers stop
// js/visitCounter.js by its name (EasyPrivacy has the rule /visitcounter.js,
// and NordVPN's Threat Protection stops it too).
(function () {
  const VISITS = {
    host: 'stefanolambiase.github.io',
    copy: 'jsons/visits.json',
    live: 'https://stefano7.goatcounter.com/counter/%2F.json',
    before: 2021,     // hits.sh total on 19 December 2026, read on hits.sh/stefanolambiase.github.io
    countUpMs: 1200   // how long the badge takes to count up to a larger number
  };

  const badge = document.getElementById('gccount');
  const value = badge && badge.querySelector('.visit-badge-value');
  if (!value || !window.fetch) return;

  let shown = null;     // The number on the badge.
  let target = null;    // The largest number arrived so far.
  let counting = false; // The badge is counting up.
  let onScreen = !('IntersectionObserver' in window);
  const noMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const write = n => { value.textContent = n.toLocaleString('en-US'); };

  // Counts up from the number on the badge to the largest number arrived,
  // fast at the start and slow at the end.
  function countUp() {
    if (counting || target <= shown) return;
    if (noMotion) {
      shown = target;
      write(shown);
      return;
    }
    if (!onScreen) return;
    counting = true;
    const from = shown, to = target, start = performance.now();
    const step = now => {
      const t = Math.min((now - start) / VISITS.countUpMs, 1);
      write(Math.round(from + (to - from) * (1 - Math.pow(1 - t, 3))));
      if (t < 1) {
        requestAnimationFrame(step);
        return;
      }
      shown = to;
      counting = false;
      countUp();  // A larger number may have arrived in the meantime.
    };
    requestAnimationFrame(step);
  }

  function arrived(counted) {
    const total = VISITS.before + counted;
    if (shown === null) {
      shown = target = total;
      write(total);
      badge.hidden = false;
    } else if (total > target) {
      target = total;
      countUp();
    }
  }

  function read(url, fromGoatCounter) {
    fetch(url)
      .then(response => {
        // Before the first visit is counted, GoatCounter answers 404 with a count of 0.
        if (!response.ok && !(fromGoatCounter && response.status === 404)) {
          throw new Error('Visitor count: ' + response.status + ' from ' + url);
        }
        return response.json();
      })
      .then(data => {
        // GoatCounter writes the number with separators, such as "1,234".
        const counted = parseInt(String(data.count).replace(/\D/g, ''), 10);
        if (isNaN(counted)) throw new Error('Visitor count: no number from ' + url);
        arrived(counted);
      })
      .catch(() => {
        // Nothing to do: the other number may still arrive.
      });
  }

  // The badge counts up only while it is on screen, so that visitors see it.
  if (!onScreen) {
    new IntersectionObserver(entries => {
      onScreen = entries[entries.length - 1].isIntersecting;
      countUp();
    }).observe(badge);
  }

  if (window.location.hostname === VISITS.host) read(VISITS.copy, false);
  read(VISITS.live, true);
})();
