// IdleCardShop landing page: latest version, browser save export, and the
// old web game's service worker removed so this page shows instead.
(function () {
  var SAVE_KEY = 'idlecardshop.save';

  // The browser game installed a service worker that served it offline.
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then(function (regs) {
      regs.forEach(function (r) { r.unregister(); });
    }).catch(function () {});
  }
  if (window.caches) {
    caches.keys().then(function (keys) {
      keys.forEach(function (k) { if (/^(shell|images)-/.test(k)) caches.delete(k); });
    }).catch(function () {});
  }

  // Latest desktop version, its date and the zip sizes.
  function mb(n) { return Math.round(n / 1048576) + ' MB'; }
  fetch('https://api.github.com/repos/NicolasCunha/idle-card-shop-core/releases/latest')
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (rel) {
      if (!rel || !rel.tag_name) return;
      var v = 'version ' + rel.tag_name.replace(/^desktop-v/, '');
      document.querySelectorAll('.version').forEach(function (el) { el.textContent = v; });
      if (rel.published_at) {
        var d = new Date(rel.published_at);
        document.querySelectorAll('.date').forEach(function (el) { el.textContent = d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) + ' · '; });
      }
      (rel.assets || []).forEach(function (a) {
        var m = /IdleCardShop-(windows|linux)\.zip/.exec(a.name);
        if (!m) return;
        document.querySelectorAll('[data-size="' + m[1] + '"]').forEach(function (el) { el.textContent = mb(a.size); });
        document.querySelectorAll('[data-asset="' + m[1] + '"]').forEach(function (el) { el.href = a.browser_download_url; });
      });
    }).catch(function () {});

  // A save from the browser game: offer to export it for the desktop game.
  var raw = null;
  try { raw = localStorage.getItem(SAVE_KEY); } catch (e) { raw = null; }
  if (!raw) return;
  var box = document.getElementById('web-save');
  box.hidden = false;
  document.getElementById('export').addEventListener('click', function () {
    var text = raw;
    try { text = JSON.stringify(JSON.parse(raw), null, 2); } catch (e) { /* export it as stored */ }
    var blob = new Blob([text], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'idlecardshop-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    document.getElementById('export-done').hidden = false;
  });
})();
