/**
 * Lull's morning timer. It runs on Google Apps Script, outside GitHub, and asks
 * GitHub to start the Daily news workflow each morning at about 6:17 Sydney time.
 * GitHub's own timer stays on as a backup.
 *
 * At about 7:30 it looks at what Lull shows. If today's news is missing or has a gap,
 * it asks GitHub to try once more and emails you what is missing and why. No gap, no email.
 *
 * Set-up steps: docs/morning-timer.md
 * The GitHub key lives only in Script Properties, under GITHUB_TOKEN.
 * Never paste it into this file.
 */
var WORKFLOW = 'https://api.github.com/repos/woeman/lull/actions/workflows/daily-news.yml';
var CHECK = 'https://woeman.github.io/lull/data/daily/news-check.json';
var ZONE = 'Australia/Sydney';
var RUNS = 'https://github.com/woeman/lull/actions/workflows/daily-news.yml';

/** Run this once. It tests the key without starting the news, then sets the two daily timers. */
function setUp() {
  // Turning on a workflow that is already on changes nothing, but it needs the same permission as starting it.
  callGitHub_('put', '/enable');
  ScriptApp.getProjectTriggers().forEach(function (trigger) {
    if (['startMorningNews', 'checkMorningNews'].indexOf(trigger.getHandlerFunction()) >= 0) ScriptApp.deleteTrigger(trigger);
  });
  // Google keeps to within about 15 minutes of the time given.
  everyDay_('startMorningNews', 6, 17);
  everyDay_('checkMorningNews', 7, 30);
  console.log('All set. The key works. The news starts at about 6:17 each morning, and the check runs at about 7:30, Sydney time.');
}

function everyDay_(name, hour, minute) {
  ScriptApp.newTrigger(name).timeBased().atHour(hour).nearMinute(minute).everyDays(1).inTimezone(ZONE).create();
}

/** The timer runs this. It starts a real news run, so only run it by hand when you want one. */
function startMorningNews() {
  callGitHub_('post', '/dispatches', { ref: 'main' });
  console.log('GitHub accepted the start.');
}

/** The second timer runs this. It emails only you, and only when something is missing. */
function checkMorningNews() {
  var today = Utilities.formatDate(new Date(), ZONE, 'yyyy-MM-dd');
  var problems = findProblems_(today);
  if (!problems.length) { console.log('Today\'s news has no gaps.'); return; }
  var next = 'GitHub has been asked to try once more. It fills only what is missing.';
  try { callGitHub_('post', '/dispatches', { ref: 'main' }); }
  catch (e) { next = 'GitHub could not be asked to try again. ' + e.message; }
  MailApp.sendEmail(
    Session.getEffectiveUser().getEmail(),
    'Lull news: ' + (problems.length === 1 ? '1 thing is' : problems.length + ' things are') + ' missing today',
    problems.map(function (p) { return '- ' + p; }).join('\n') + '\n\n' + next + '\n\nThe runs: ' + RUNS
  );
}

function findProblems_(today) {
  var answer = UrlFetchApp.fetch(CHECK + '?day=' + today, { muteHttpExceptions: true });
  var report = null;
  if (answer.getResponseCode() === 200) {
    try { report = JSON.parse(answer.getContentText()); } catch (e) { report = null; }
  }
  if (!report || report.dateISO !== today) return ['Today\'s news isn\'t in Lull yet. The run hasn\'t started, hasn\'t finished, or failed before it could save.'];
  return (report.gaps || []).map(function (gap) { return gap.what + '. ' + gap.why; });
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
