/* Counts visits and a few actions, as the Privacy Policy describes: no cookies, nothing
   saved on the device, a fresh random id on every page load, and never a name, a prayer
   or an email address. Nothing is counted if the browser sends Do Not Track. */
(function () {
  var KEY = 'phc_ywi3MEwVVz78fTuPkvn8CMnaSXhyZjT9fjjS26RU4h9V';
  var live = /^(www\.)?overtheirlives\.com$/.test(location.hostname);
  var dnt = navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.msDoNotTrack === '1';
  var on = live && !dnt && window.fetch;
  var id = window.crypto && crypto.randomUUID ? crypto.randomUUID() : 'v' + Date.now() + Math.random().toString(16).slice(2);
  var ua = navigator.userAgent || '';
  var browser = /Edg\//.test(ua) ? 'Edge' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /Firefox|FxiOS/.test(ua) ? 'Firefox' : /Chrome|CriOS/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : 'Other';
  var os = /Android/.test(ua) ? 'Android' : /iPhone|iPad|iPod/.test(ua) ? 'iOS' : /Windows/.test(ua) ? 'Windows' : /Mac OS X/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'Other';
  var device = /iPad|Tablet/.test(ua) ? 'Tablet' : /Mobi|iPhone|Android/.test(ua) ? 'Mobile' : 'Desktop';
  var path = location.pathname.replace(/^\/join\/.*/, '/join');   // an invitation's code is never sent
  var from = '';
  try { from = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
  if (from === location.hostname) from = '';
  window.otlCount = function (name) {
    if (!on) return;
    var body = JSON.stringify({ api_key: KEY, event: name, distinct_id: id, properties: {
      $process_person_profile: false, $geoip_disable: true, $lib: 'otl-web',
      $current_url: location.origin + path, $pathname: path, $host: location.hostname,
      $referring_domain: from, $browser: browser, $os: os, $device_type: device
    } });
    try { fetch('https://us.i.posthog.com/i/v0/e/', { method: 'POST', body: body, keepalive: true, headers: { 'Content-Type': 'text/plain' } }).catch(function () {}); } catch (e) {}
  };
  otlCount('$pageview');
})();
