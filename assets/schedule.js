/* Upcoming Iowa Hawkeyes schedule (text only). Source: hawkeyesports.com official site API.
   Tries the live feed first, then a dated snapshot (../data/schedule.json, refreshed daily by a GitHub Action). */
(function () {
  var API = 'https://hawkeyesports.com/website-api/schedule-events';
  var SPORTS = [
    { id: 6, name: 'Football', slug: 'football' },
    { id: 8, name: "Men\u2019s basketball", slug: 'mbball' },
    { id: 21, name: "Women\u2019s basketball", slug: 'wbball' },
    { id: 30, name: 'Wrestling', slug: 'wrestling' }
  ];
  var TZ = 'America/Chicago';
  function q(id, n) {
    return API + '?filter%5Bschedule.sport_id%5D=' + id + '&filter%5Bupcoming%5D=true&filter%5Bnot_cancelled%5D=true' +
      '&sort=datetime&per_page=' + n + '&include=opponent,secondOpponent,schedule.sport,tournament';
  }
  function norm(e) {
    return { dt: e.datetime, tba: !!e.tba, venue: e.venue_type, opp: e.opponent_name || '', loc: e.location || '', promo: e.promo_title || '',
      tourney: (e.tournament && e.tournament.name) || '', neutralPrep: e.neutral_event_preposition || 'vs' };
  }
  function when(g) {
    var d = new Date(g.dt);
    if (isNaN(d)) return { day: 'Date TBA', time: '' };
    var day = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: TZ });
    var time = g.tba ? 'Time TBA' : d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: TZ }) + ' CT';
    return { day: day, time: time };
  }
  function pre(g) { return g.venue === 'away' ? 'at' : (g.venue === 'neutral' ? 'vs' : 'vs'); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function render(box, data, asOf, live) {
    var compact = box.hasAttribute('data-compact');
    var per = parseInt(box.getAttribute('data-per') || (compact ? 2 : 4), 10);
    var now = Date.now() - 3 * 3600 * 1000;
    box.textContent = '';
    var grid = el('div', 'sch-grid');
    SPORTS.forEach(function (s) {
      var games = (data[s.slug] || []).filter(function (g) { return new Date(g.dt).getTime() >= now; }).slice(0, per);
      var col = el('section', 'sch-col'); var h = el('h3', 'sch-sport'); var ha = el('a', '', s.name); ha.href = 'https://hawkeyesports.com/sports/' + s.slug + '/schedule'; ha.rel = 'noopener'; h.appendChild(ha); col.appendChild(h);
      var ul = el('ul', 'sch-list');
      if (!games.length) { ul.appendChild(el('li', 'sch-empty', 'No games listed yet')); }
      games.forEach(function (g) {
        var w = when(g), li = el('li', 'sch-game');
        li.appendChild(el('span', 'sch-when', w.day + (w.time ? ' \u00B7 ' + w.time : '')));
        var opp = pre(g) + ' ' + g.opp;
        li.appendChild(el('span', 'sch-opp', opp));
        var meta = [g.loc, g.promo || g.tourney].filter(Boolean).join(' \u00B7 ');
        if (meta && !compact) li.appendChild(el('span', 'sch-meta', meta));
        ul.appendChild(li);
      });
      col.appendChild(ul); grid.appendChild(col);
    });
    box.appendChild(grid);
    var foot = el('p', 'sch-foot');
    foot.appendChild(document.createTextNode(live ? 'Live from the official Hawkeye Sports schedule. Times Central. ' : 'Saved copy as of ' + asOf + '; times Central. '));
    var a = el('a', '', 'Full schedules at hawkeyesports.com'); a.href = 'https://hawkeyesports.com/'; a.rel = 'noopener';
    foot.appendChild(a); box.appendChild(foot);
    box.setAttribute('data-state', live ? 'live' : 'snapshot');
  }
  function fallbackLink(box) {
    box.textContent = '';
    var p = el('p', 'sch-foot', 'The schedule is not loading right now. ');
    var a = el('a', '', 'See the full schedules at hawkeyesports.com'); a.href = 'https://hawkeyesports.com/'; a.rel = 'noopener';
    p.appendChild(a); box.appendChild(p); box.setAttribute('data-state', 'offline');
  }
  function loadLive(per) {
    return Promise.all(SPORTS.map(function (s) {
      return fetch(q(s.id, per + 4)).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (j) { return j.data.map(norm); });
    })).then(function (arr) { var out = {}; SPORTS.forEach(function (s, i) { out[s.slug] = arr[i]; }); return out; });
  }
  function loadSnap(base) {
    return fetch(base + 'data/schedule.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-schedule]'), function (box) {
    var per = parseInt(box.getAttribute('data-per') || (box.hasAttribute('data-compact') ? 2 : 4), 10);
    var base = box.getAttribute('data-base') || '../';
    if (!window.fetch) return fallbackLink(box);
    loadLive(per).then(function (d) { render(box, d, '', true); })
      .catch(function () {
        loadSnap(base).then(function (s) {
          var asOf = new Date(s.asOf).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: TZ });
          render(box, s.sports, asOf, false);
        }).catch(function () { fallbackLink(box); });
      });
  });
})();
