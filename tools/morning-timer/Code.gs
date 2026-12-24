/**
 * Lull's morning timer. It runs on Google Apps Script, outside GitHub, and asks
 * GitHub to start the Daily news workflow each morning at about 6:17 Sydney time.
 * GitHub's own timer stays on as a backup.
 *
 * Set-up steps: docs/morning-timer.md
 * The GitHub key lives only in Script Properties, under GITHUB_TOKEN.
 * Never paste it into this file.
 */
var WORKFLOW = 'https://api.github.com/repos/woeman/lull/actions/workflows/daily-news.yml';

/** Run this once. It tests the key without starting the news, then sets the daily timer. */
function setUp() {
  // Turning on a workflow that is already on changes nothing, but it needs the same permission as starting it.
  callGitHub_('put', '/enable');
  ScriptApp.getProjectTriggers().forEach(function (trigger) {
    if (trigger.getHandlerFunction() === 'startMorningNews') ScriptApp.deleteTrigger(trigger);
  });
  // Google keeps to within about 15 minutes of the time given.
  ScriptApp.newTrigger('startMorningNews')
    .timeBased()
    .atHour(6)
    .nearMinute(17)
    .everyDays(1)
    .inTimezone('Australia/Sydney')
    .create();
  console.log('All set. The key works, and the news starts each morning at about 6:17 Sydney time.');
}

/** The timer runs this. It starts a real news run, so only run it by hand when you want one. */
function startMorningNews() {
  callGitHub_('post', '/dispatches', { ref: 'main' });
  console.log('GitHub accepted the start.');
}

function callGitHub_(method, path, body) {
  var token = (PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN') || '').trim();
  if (!token) throw new Error('GITHUB_TOKEN is missing. Add it in Project Settings, under Script Properties.');
  var options = {
    method: method,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: 'Bearer ' + token,
      'X-GitHub-Api-Version': '2022-11-28'
    },
    muteHttpExceptions: true
  };
  if (body) {
    options.contentType = 'application/json';
    options.payload = JSON.stringify(body);
  }
  var code = UrlFetchApp.fetch(WORKFLOW + path, options).getResponseCode();
  if (code >= 200 && code < 300) return;
  var why = code === 401 ? 'The key is wrong or has expired. Make a new one.'
    : code === 403 || code === 404 ? 'The key needs the lull repository and Actions set to Read and write.'
    : 'Try again later. GitHub\'s own timer is still the backup.';
  throw new Error('GitHub answered ' + code + '. ' + why);
}
