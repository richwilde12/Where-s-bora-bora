/* House of Games: lets the pages run outside Apps Script (e.g. GitHub Pages).
   Inside Apps Script, google.script.run already exists and this file does nothing.
   Outside, it provides the same google.script.run calls over the JSON API (doPost in Code.gs). */
(function () {
  if (window.google && window.google.script && window.google.script.run) return;
  var API = window.HOG_API;
  window.HOG_STANDALONE = true;
  var FNS = ['getRoundState', 'getPlayerState', 'submitGuess', 'getLeaderboardData', 'getMyStats',
    'getGameData', 'archiveRound', 'resetGame', 'clearLeaderboard', 'updateTarget', 'getPublicPlayerUrl',
    'getPlaces', 'addPlace', 'removePlace', 'getGamePlan', 'saveGamePlan', 'startPlannedRound',
    'startCountdown', 'cancelCountdown', 'setShowState', 'getTvState', 'getTvSetup', 'savePhoto', 'getHallOfFame'];
  function Runner(ok, fail) { this._ok = ok; this._fail = fail; }
  Runner.prototype.withSuccessHandler = function (fn) { return new Runner(fn, this._fail); };
  Runner.prototype.withFailureHandler = function (fn) { return new Runner(this._ok, fn); };
  FNS.forEach(function (name) {
    Runner.prototype[name] = function () {
      var args = Array.prototype.slice.call(arguments), ok = this._ok, fail = this._fail;
      var report = function (err) { if (fail) fail(err); else console.error(name + ' failed:', err); };
      if (!API || API.indexOf('script.google.com') === -1) { report(new Error('Set your Apps Script address in config.js')); return; }
      fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // a "simple" request: no CORS preflight
        body: JSON.stringify({ fn: name, args: args }),
        redirect: 'follow',
        cache: 'no-store'
      })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (res && res.ok) { if (ok) ok(res.result); }
          else report(new Error((res && res.error) || 'Server error'));
        })
        .catch(report);
    };
  });
  window.google = window.google || {};
  window.google.script = { run: new Runner(null, null) };
})();
