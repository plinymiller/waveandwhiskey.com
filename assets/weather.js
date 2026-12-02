/* Live Bondurant, IA temperature via Open-Meteo (free, no key). Data: Open-Meteo.com, CC BY 4.0 */
(function () {
  var URL = 'https://api.open-meteo.com/v1/forecast?latitude=41.70054&longitude=-93.46216' +
    '&current=temperature_2m,weather_code&temperature_unit=fahrenheit&timezone=America%2FChicago';
  var CODES = { 0: 'Clear', 1: 'Mostly clear', 2: 'Partly cloudy', 3: 'Overcast', 45: 'Fog', 48: 'Fog', 51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle',
    56: 'Freezing drizzle', 57: 'Freezing drizzle', 61: 'Light rain', 63: 'Rain', 65: 'Heavy rain', 66: 'Freezing rain', 67: 'Freezing rain',
    71: 'Light snow', 73: 'Snow', 75: 'Heavy snow', 77: 'Snow grains', 80: 'Rain showers', 81: 'Rain showers', 82: 'Heavy showers',
    85: 'Snow showers', 86: 'Heavy snow showers', 95: 'Thunderstorm', 96: 'Thunderstorm, hail', 99: 'Thunderstorm, hail' };
  function init(box) {
    var temp = box.querySelector('[data-wx-temp]'), desc = box.querySelector('[data-wx-desc]');
    function fail() { box.setAttribute('data-state', 'offline'); if (temp) temp.textContent = '--'; if (desc) desc.textContent = 'weather unavailable'; }
    if (!window.fetch) return fail();
    function load(tries) {
      var ctl = window.AbortController ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 8000);
      fetch(URL, ctl ? { signal: ctl.signal } : {}).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (j) {
          clearTimeout(timer);
          var t = j && j.current && j.current.temperature_2m;
          if (typeof t !== 'number') throw new Error('no data');
          temp.textContent = Math.round(t) + '\u00B0F';
          desc.textContent = CODES[j.current.weather_code] || '';
          box.setAttribute('data-state', 'ok');
        }).catch(function () { clearTimeout(timer); if (tries > 1) load(tries - 1); else fail(); });
    }
    load(3);
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-weather]'), init);
})();
