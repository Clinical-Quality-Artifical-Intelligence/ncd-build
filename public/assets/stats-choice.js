/* Opt-out for Cloudflare Web Analytics.
   Cloudflare adds its own script to every page, so we cannot simply leave it out.
   If the visitor has opted out, we add a content security policy that stops it running.
   Load this first in <head>, WITHOUT defer or async, or it will be too late.
   The same file is used on the main, handbook and Build sites: keep the copies identical.
   If a site starts using a script from another host, add that host to ALLOWED. */
(function () {
  var NAME = 'ncd-no-stats';
  var SITE = 'nursingcitizendevelopment.com';
  var YEAR = 31536000;
  var ALLOWED = "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://*.google-analytics.com https://*.i.posthog.com; worker-src 'self' blob:";

  function optedOut() {
    return document.cookie.split(';').some(function (c) { return c.trim() === NAME + '=1'; });
  }
  function save(out) {
    var host = window.location.hostname;
    var shared = host === SITE || host.slice(-SITE.length - 1) === '.' + SITE;
    document.cookie = NAME + '=1; path=/; SameSite=Lax; Max-Age=' + (out ? YEAR : 0) +
      (shared ? '; domain=' + SITE : '') + (window.location.protocol === 'https:' ? '; Secure' : '');
  }

  // Cloudflare sends one last message when a page closes. Stop that too, so opting out works at once.
  var send = navigator.sendBeacon;
  if (send) {
    navigator.sendBeacon = function (url) {
      if (optedOut() && String(url).indexOf('/cdn-cgi/rum') !== -1) return true;
      return send.apply(navigator, arguments);
    };
  }

  if (optedOut()) {
    var policy = document.createElement('meta');
    policy.httpEquiv = 'Content-Security-Policy';
    policy.content = ALLOWED;
    document.head.appendChild(policy);
    save(true); // renew, so the choice lasts for people who keep visiting
  }

  // The button is on the privacy pages only
  document.addEventListener('DOMContentLoaded', function () {
    var button = document.querySelector('[data-stats-choice]');
    var status = document.querySelector('[data-stats-status]');
    if (!button || !status) return;
    function show() {
      button.textContent = optedOut() ? 'Allow Cloudflare Web Analytics' : 'Opt out of Cloudflare Web Analytics';
    }
    show();
    button.hidden = false;
    button.addEventListener('click', function () {
      var out = !optedOut();
      save(out);
      show();
      if (optedOut() !== out) {
        status.textContent = 'Your browser did not save this choice. It may be blocking cookies.';
      } else {
        status.textContent = out
          ? 'You have opted out.'
          : 'Cloudflare Web Analytics is on. This applies from the next page you open.';
      }
    });
  });
})();
