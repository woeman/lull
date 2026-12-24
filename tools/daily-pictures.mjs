// Draw one picture for each saved daily story, and one three-panel comic.
// Pictures and picture checks use GEMINI_IMAGE_KEY. The comic script uses
// GEMINI_API_KEY. Picture checks use the Flash-Lite model. Neither key is
// printed, saved or committed. The comic is drawn last, so story
// drawings always get their share first. COMIC_ON below switches it off.
import { spawn } from 'node:child_process';
import { mkdir, readdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  FLASH_LITE_MODEL, FLASH_MODEL, choosePicture, isSadStory, wordCount
} from './daily-news.mjs';

export const IMAGE_MODEL = 'gemini-3.1-flash-image';
export const IMAGE_SIZE = '1K';
export const MAX_PICTURES_PER_DAY = 10;
export const STORY_WIDTH = 900;
export const STORY_HEIGHT = 507;
export const STORY_MAX_BYTES = 150 * 1024;
export const COMIC_WIDTH = 1080;
export const COMIC_HEIGHT = 930;
export const PICTURE_KEEP_DAYS = 60;
// The daily comic is switched on. Set this to false to stop writing and drawing it.
export const COMIC_ON = true;

const DRAWN_STORY = /^(\d{4}-\d{2}-\d{2})-(markets|politics|tech|insurance)\.webp$/;
const DRAWN_COMIC = /^(\d{4}-\d{2}-\d{2})-comic-[123]\.webp$/;
const DRAWN_ANY = /^(\d{4}-\d{2}-\d{2})-(?:markets|politics|tech|insurance|comic-[123])\.webp$/;

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const redact = (text, ...keys) => {
  let out = String(text || '');
  for (const key of keys) if (key) out = out.split(key).join('[key]');
  return out.slice(0, 400);
};

export function drawnStoryFile(dateISO, topic) {
  return dateISO + '-' + topic + '.webp';
}

export function drawnComicFile(dateISO, panel) {
  return dateISO + '-comic-' + panel + '.webp';
}

export function isDrawnStoryArt(file, dateISO, topic) {
  const name = String(file || '').replace(/^.*\//, '');
  const match = name.match(DRAWN_STORY);
  if (!match) return false;
  if (dateISO && match[1] !== dateISO) return false;
  if (topic && match[2] !== topic) return false;
  return true;
}

export function isDrawnArt(file) {
  return DRAWN_ANY.test(String(file || '').replace(/^.*\//, ''));
}

function daysBetween(laterISO, earlierISO) {
  return (Date.parse(laterISO + 'T00:00:00Z') - Date.parse(earlierISO + 'T00:00:00Z')) / 864e5;
}

async function loadJson(path, fallback) {
  try { return JSON.parse(await readFile(path, 'utf8')); }
  catch { return fallback; }
}

async function saveJson(path, value) {
  await writeFile(path, JSON.stringify(value, null, 2) + '\n');
}

function storySad(story) {
  return isSadStory([story?.title, story?.summary, story?.why].filter(Boolean).join(' '));
}

function artPath(root, file) {
  return join(root, 'data/daily/art', String(file || '').replace(/^.*\//, ''));
}

async function readArt(root, file) {
  try { return await readFile(artPath(root, file)); }
  catch { return null; }
}

function runFfmpeg(args) {
  return new Promise((resolve, reject) => {
    const child = spawn('ffmpeg', args, { stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    child.stderr.on('data', chunk => { err += chunk; });
    child.on('error', reject);
    child.on('close', code => code === 0 ? resolve() : reject(new Error(err.slice(-300) || 'ffmpeg failed')));
  });
}

export async function encodeWebp(bytes, { width, height, maxBytes }) {
  const stamp = Date.now() + '-' + Math.random().toString(16).slice(2);
  const input = join(tmpdir(), 'lull-pic-' + stamp + '.bin');
  const output = join(tmpdir(), 'lull-pic-' + stamp + '.webp');
  await writeFile(input, bytes);
  try {
    const qualities = maxBytes ? [72, 60, 48, 36, 24] : [78];
    let last = null;
    for (const quality of qualities) {
      await runFfmpeg([
        '-y', '-i', input,
        '-vf', 'scale=' + width + ':' + height + ':force_original_aspect_ratio=increase,crop=' + width + ':' + height,
        '-c:v', 'libwebp', '-quality', String(quality),
        output
      ]);
      last = await readFile(output);
      if (!maxBytes || last.length <= maxBytes) return last;
    }
    throw new Error('picture is still over ' + maxBytes + ' bytes');
  } finally {
    try { await unlink(input); } catch {}
    try { await unlink(output); } catch {}
  }
}

async function loadPictureCount(root, dateISO) {
  const path = join(root, 'data/daily/pictures.json');
  const saved = await loadJson(path, null);
  if (saved?.dateISO === dateISO) return { path, dateISO, count: Number(saved.count) || 0 };
  return { path, dateISO, count: 0 };
}

async function reservePicture(state) {
  if (state.count >= MAX_PICTURES_PER_DAY) return false;
  state.count += 1;
  await saveJson(state.path, { dateISO: state.dateISO, count: state.count });
  return true;
}

async function refundPicture(state) {
  state.count = Math.max(0, (Number(state.count) || 0) - 1);
  await saveJson(state.path, { dateISO: state.dateISO, count: state.count });
}

function imagePart(bytes, mime = 'image/webp') {
  return { inlineData: { mimeType: mime, data: Buffer.from(bytes).toString('base64') } };
}

function readImageBytes(raw) {
  let data;
  try { data = JSON.parse(raw); } catch { return null; }
  const parts = data?.candidates?.[0]?.content?.parts || [];
  for (const part of parts) {
    const blob = part.inlineData || part.inline_data;
    const encoded = blob?.data;
    if (encoded) return Buffer.from(encoded, 'base64');
  }
  return null;
}

export function createImageGemini({ apiKey, fetchImpl, log = console, count, retryDelayMs = 5000 }) {
  async function draw({ prompt, images = [], aspectRatio }) {
    if (!apiKey) throw new Error('GEMINI_IMAGE_KEY is missing.');
    const parts = [{ text: prompt }, ...images.map(img => imagePart(img.bytes, img.mime || 'image/webp'))];
    const body = {
      contents: [{ role: 'user', parts }],
      generationConfig: {
        responseModalities: ['TEXT', 'IMAGE'],
        imageConfig: { aspectRatio, imageSize: IMAGE_SIZE }
      }
    };
    let lastErr;
    for (let attempt = 1; attempt <= 3; attempt++) {
      if (count && !(await reservePicture(count))) {
        const err = new Error('Daily picture limit is reached.');
        err.pictureLimit = true;
        throw err;
      }
      try {
        const r = await fetchImpl('https://generativelanguage.googleapis.com/v1beta/models/' + IMAGE_MODEL + ':generateContent', {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
          signal: AbortSignal.timeout(180000),
          body: JSON.stringify(body)
        });
        const raw = await r.text();
        if (!r.ok) {
          lastErr = new Error('Gemini ' + IMAGE_MODEL + ' returned ' + r.status + ': ' + redact(raw, apiKey));
          log.error?.(lastErr.message);
          if (r.status === 429 || r.status === 503) {
            if (count) await refundPicture(count);
            await sleep(Math.min(65, retryDelayMs / 1000 * attempt) * 1000);
            continue;
          }
          throw lastErr;
        }
        const bytes = readImageBytes(raw);
        if (!bytes) throw new Error('Gemini ' + IMAGE_MODEL + ' returned no picture');
        return bytes;
      } catch (e) {
        if (e?.pictureLimit) throw e;
        lastErr = new Error(redact(e.message || e, apiKey));
        if (attempt === 3) throw lastErr;
        await sleep(Math.min(retryDelayMs, attempt * 2000));
      }
    }
    throw lastErr || new Error('picture request failed');
  }
  return { draw };
}

async function writingJson({ apiKey, fetchImpl, prompt, schema, images = [], log, models = [FLASH_MODEL, FLASH_LITE_MODEL] }) {
  let lastErr;
  for (const model of models) {
    try {
      const parts = [{ text: prompt }, ...images.map(img => imagePart(img.bytes, img.mime || 'image/webp'))];
      const generationConfig = { responseMimeType: 'application/json', responseJsonSchema: schema, maxOutputTokens: 4096 };
      const r = await fetchImpl('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
        signal: AbortSignal.timeout(90000),
        body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig })
      });
      const raw = await r.text();
      if (!r.ok) {
        lastErr = new Error('Gemini ' + model + ' returned ' + r.status + ': ' + redact(raw, apiKey));
        log.error?.(lastErr.message);
        continue;
      }
      let data;
      try { data = JSON.parse(raw); } catch { lastErr = new Error('Gemini returned non-JSON'); continue; }
      const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text).filter(Boolean).join('') || '';
      const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
      return JSON.parse(cleaned);
    } catch (e) {
      lastErr = new Error(redact(e.message || e, apiKey));
      log.error?.(lastErr.message);
    }
  }
  throw lastErr || new Error('writing request failed');
}

async function askWriter(opts, prompt, schema, images = []) {
  if (typeof opts.gemini?.generate === 'function') return opts.gemini.generate(prompt, schema);
  if (opts.apiKey) return writingJson({ apiKey: opts.apiKey, fetchImpl: opts.fetchImpl, prompt, schema, images, log: opts.log });
  throw new Error('GEMINI_API_KEY is missing.');
}

async function askLook(opts, prompt, schema, images = []) {
  if (typeof opts.look === 'function') return opts.look({ prompt, schema, images });
  if (typeof opts.gemini?.generate === 'function') return opts.gemini.generate(prompt, schema);
  if (opts.imageKey) {
    return writingJson({
      apiKey: opts.imageKey, fetchImpl: opts.fetchImpl, prompt, schema, images, log: opts.log,
      models: [FLASH_LITE_MODEL]
    });
  }
  throw new Error('GEMINI_IMAGE_KEY is missing.');
}

async function lookPicture(opts, prompt, images) {
  let lastErr;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const look = await askLook(opts, prompt, LOOK_SCHEMA, images);
      if (look && typeof look === 'object') return { answered: true, look };
      lastErr = new Error('picture check returned no answer');
    } catch (e) {
      lastErr = e;
      opts.log.error?.('Picture check failed. ' + redact(e.message || e, opts.imageKey, opts.apiKey));
    }
  }
  return { answered: false, error: lastErr };
}

function styleRefs(catalog, topic) {
  const fitting = catalog.filter(p => (p.topics || []).includes(topic));
  const pool = fitting.length >= 2 ? fitting : catalog;
  return pool.slice(0, 2);
}

function storyPrompt(story) {
  return [
    'Draw one new picture that belongs beside the two attached Cedent engravings.',
    'Match their style: fine engraved lines, muted paper colour, one strong idea in big shapes that reads on a phone.',
    'Wide landscape format. Show the subject of this news story with simple figures and objects.',
    'No lettering, numbers, logos, flags of parties, or likeness of any real person, even if the story names them.',
    'Story topic: ' + story.id + '.',
    'Title: ' + story.title,
    'Summary: ' + story.summary
  ].join('\n');
}

function comicPrompt(panel, withScene) {
  return [
    'Draw one comic panel in ink and wash on cream paper, like the attached character sheet.',
    'Not cartoony: natural proportions, real faces, muted colours.',
    'Characters, keep faces and clothes the same as the sheet: the Gaffer (flat cap, moustache, waxed jacket), the young woman in the mustard jumper, and the greyhound.',
    'Leave the top quarter of the picture empty cream paper. Do not draw any words, letters, numbers, logos or speech balloons.',
    'No likeness of any real person, and no flags of parties.',
    withScene ? 'The second attached picture is the room and the light. Keep that same place, the same moment, and the same light.' : '',
    'What is seen: ' + panel.scene
  ].filter(Boolean).join('\n');
}

function lookPrompt(kind, panel) {
  const lines = [
    'Picture check. Answer JSON only.',
    kind === 'comic'
      ? 'The first attached picture is the character sheet. The second attached picture is comic panel ' + panel + ', the panel being checked.' + (panel > 1 ? ' The third attached picture is comic panel 1, sent so the characters can be compared.' : '')
      : 'The attached picture is the story picture being checked.',
    'Look at the edges and margins too, not only the middle of the picture.',
    'Copy out any readable letters, words or numbers you can see into seenText, including words in the margins. If you can see no readable text, seenText is an empty string. Answers such as none, no text, N/A or no visible text mean there is no text.',
    'Scribbled lines that only suggest print, as on a newspaper, are not lettering. Readable letters, words or numbers are lettering.',
    'lettering is true if any readable letters, words or numbers are drawn, or if any logos or flags of parties are drawn.',
    'likeness is true if it shows a real person.',
    'extraLimbs is true if a person or animal has extra or missing limbs.',
    kind === 'comic'
      ? (panel > 1
        ? 'wrongCharacter is true only when a face, the clothes or the dog clearly differ from the character sheet or from the first comic picture. A new angle or a new expression is not wrongCharacter.'
        : 'wrongCharacter is true if the Gaffer, the woman in the mustard jumper, or the greyhound does not match the character sheet.')
      : 'wrongCharacter is false.',
    'ok is true only when lettering, likeness, extraLimbs and wrongCharacter are all false.',
    'alt is one sentence that describes the drawing only, with no news claim.'
  ];
  return lines.join('\n');
}

const LOOK_SCHEMA = {
  type: 'object',
  properties: {
    ok: { type: 'boolean' },
    lettering: { type: 'boolean' },
    likeness: { type: 'boolean' },
    extraLimbs: { type: 'boolean' },
    wrongCharacter: { type: 'boolean' },
    seenText: { type: 'string' },
    alt: { type: 'string' }
  },
  required: ['ok', 'lettering', 'likeness', 'extraLimbs', 'wrongCharacter', 'seenText', 'alt']
};

function seenCompact(value) {
  return String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function noneSeenText(value) {
  return /^(none|no text|n a|na|no visible text|nothing|no words|no lettering|no readable text|empty|nil|no text visible)$/.test(seenCompact(value));
}

function scribbleOnly(value) {
  const compact = seenCompact(value);
  return Boolean(compact) && /scribbl|suggest print|newspaper lines|lines of print/.test(compact) && !/\b(panel|score|title)\b/.test(compact);
}

function plainSeenText(value) {
  const text = String(value || '').trim();
  if (!text || noneSeenText(text) || scribbleOnly(text)) return '';
  return text;
}

function letteringFailed(raw) {
  if (plainSeenText(raw?.seenText)) return true;
  if (noneSeenText(raw?.seenText) || scribbleOnly(raw?.seenText)) return false;
  return raw?.lettering === true;
}

function lookReason(raw) {
  if (!raw || typeof raw !== 'object') return 'the picture check returned no answer';
  const reasons = [];
  const seen = plainSeenText(raw.seenText);
  if (letteringFailed(raw)) reasons.push('lettering' + (seen ? ': ' + seen : ''));
  if (raw.likeness) reasons.push('a real likeness');
  if (raw.extraLimbs) reasons.push('extra or missing limbs');
  if (raw.wrongCharacter) reasons.push('the wrong character');
  if (!String(raw.alt || '').trim()) reasons.push('no drawing description');
  return reasons.join('; ') || 'the picture check did not pass';
}

function lookPassed(raw) {
  return raw && !letteringFailed(raw) && !raw.likeness && !raw.extraLimbs && !raw.wrongCharacter && String(raw.alt || '').trim()
    && (raw.ok === true || noneSeenText(raw.seenText) || scribbleOnly(raw.seenText));
}

function localComicErrors(script) {
  const errors = [];
  if (!script?.title || !script?.story) errors.push('comic needs a title and story');
  if (!Array.isArray(script?.panels) || script.panels.length !== 3) errors.push('comic needs three panels');
  for (const [i, panel] of (script?.panels || []).entries()) {
    if (!panel?.who || !panel?.says) errors.push('panel ' + (i + 1) + ' needs who and says');
    if (!String(panel?.scene || '').trim()) errors.push('panel ' + (i + 1) + ' needs a scene');
    if (wordCount(panel?.says) > 14) errors.push('panel ' + (i + 1) + ' is over 14 words');
  }
  if (wordCount(script?.panels?.[2]?.says) > 12) errors.push('the last line is over 12 words');
  if (!(script?.panels || []).some(panel => /greyhound/i.test(panel?.who || ''))) errors.push('the greyhound needs a line');
  return errors;
}

function engravingFor(catalog, story, usedToday) {
  return choosePicture(catalog, String(story.art?.file || '').replace(/^.*\//, ''), {
    topic: story.id,
    sad: storySad(story),
    usedToday,
    usedRecently: new Set(),
    storyText: [story.title, story.summary, story.why].join(' '),
    exists: () => true
  });
}

async function restoreEngraving(root, catalog, story, usedToday) {
  const picture = engravingFor(catalog, story, usedToday);
  if (!picture) return;
  story.art = {
    file: 'data/daily/art/' + picture.file,
    alt: picture.alt,
    width: picture.width,
    height: picture.height
  };
}

export async function tidyOldPictures({ root, dateISO, catalog, log }) {
  const artDir = join(root, 'data/daily/art');
  let names = [];
  try { names = await readdir(artDir); } catch { return; }
  const stale = names.filter(name => {
    const match = name.match(DRAWN_ANY);
    return match && daysBetween(dateISO, match[1]) > PICTURE_KEEP_DAYS;
  });
  for (const name of stale) {
    try { await unlink(join(artDir, name)); } catch {}
  }
  const dailyDir = join(root, 'data/daily');
  let files = [];
  try { files = (await readdir(dailyDir)).filter(name => /^\d{4}-\d{2}-\d{2}\.json$/.test(name)); } catch { return; }
  for (const name of files) {
    const dayISO = name.replace(/\.json$/, '');
    if (daysBetween(dateISO, dayISO) <= PICTURE_KEEP_DAYS) continue;
    const path = join(dailyDir, name);
    const day = await loadJson(path, null);
    if (!day?.stories) continue;
    let changed = false;
    const used = new Set();
    for (const story of day.stories) {
      const file = String(story.art?.file || '').replace(/^.*\//, '');
      if (isDrawnStoryArt(file) || stale.includes(file)) {
        await restoreEngraving(root, catalog, story, used);
        changed = true;
      }
      if (story.art?.file) used.add(String(story.art.file).replace(/^.*\//, ''));
    }
    if (day.comic) {
      delete day.comic;
      changed = true;
    }
    if (changed) {
      await saveJson(path, day);
      log.log?.('Pointed ' + dayISO + ' back to saved engravings.');
    }
  }
}

async function countedDraw(opts, count, req) {
  if (opts.drawImage) {
    if (!(await reservePicture(count))) return null;
    return opts.drawImage(req);
  }
  return opts.imageGemini.draw(req);
}

async function drawChecked({ opts, count, prompt, images, aspectRatio, size, kind, panel, checkImages, label }) {
  const draw = req => countedDraw(opts, count, req);
  let bytes;
  try { bytes = await draw({ prompt, images, aspectRatio }); }
  catch (e) {
    opts.log.error?.('Picture draw failed. ' + redact(e.message || e, opts.imageKey, opts.apiKey));
    return e?.pictureLimit ? { stop: true, limit: true } : null;
  }
  if (!bytes) return { stop: true, limit: true };
  let encoded;
  try { encoded = await encodeWebp(bytes, size); }
  catch (e) {
    opts.log.error?.('Picture could not be saved as WebP. ' + (e.message || e));
    return null;
  }
  const lookImages = checkImages ? checkImages(encoded) : [{ bytes: encoded, mime: 'image/webp' }];
  let verdict = await lookPicture(opts, lookPrompt(kind, panel), lookImages);
  if (!verdict.answered) return { stop: true };
  if (lookPassed(verdict.look)) return { bytes: encoded, alt: String(verdict.look.alt).trim() };
  const firstReason = lookReason(verdict.look);
  const redrawLead = '\nThe last picture failed its check because: ' + firstReason + '.' + (letteringFailed(verdict.look) ? ' Draw a scene with no screens, signs, papers, number plates, initials or labels.' : '');
  try { bytes = await draw({ prompt: prompt + redrawLead + '\nRedraw with no lettering, no real likeness, correct limbs and the same characters.', images, aspectRatio }); }
  catch (e) {
    opts.log.error?.('Picture redraw failed. ' + redact(e.message || e, opts.imageKey, opts.apiKey));
    return e?.pictureLimit ? { stop: true, limit: true } : null;
  }
  if (!bytes) return { stop: true, limit: true };
  try { encoded = await encodeWebp(bytes, size); }
  catch { return null; }
  verdict = await lookPicture(opts, lookPrompt(kind, panel), checkImages ? checkImages(encoded) : [{ bytes: encoded, mime: 'image/webp' }]);
  if (!verdict.answered) return { stop: true };
  if (lookPassed(verdict.look)) return { bytes: encoded, alt: String(verdict.look.alt).trim() };
  const twice = (kind === 'story' && label ? label : 'comic panel ' + panel) + ' picture failed its check twice. ' + lookReason(verdict.look);
  opts.log.error?.(twice);
  return { failed: true, reason: lookReason(verdict.look) };
}

async function pickLightStory(opts, stories) {
  const light = stories.filter(story => !storySad(story));
  if (!light.length) return null;
  if (light.length === 1) return light[0];
  try {
    const raw = await askWriter(opts, [
      'Pick the lightest news story of the day for a short comic.',
      'Prefer systems, jargon or money over harm. Never pick a story about deaths, injuries or lost homes.',
      'Return JSON with id equal to one of these: ' + light.map(s => s.id).join(', ') + '.',
      light.map(s => s.id + ': ' + s.title + ' — ' + s.summary).join('\n')
    ].join('\n'), {
      type: 'object',
      properties: { id: { type: 'string' } },
      required: ['id']
    });
    return light.find(story => story.id === raw.id) || light[0];
  } catch {
    return light[0];
  }
}

function comicPanelSchema() {
  return {
    type: 'object',
    properties: {
      who: { type: 'string' },
      says: { type: 'string' },
      scene: { type: 'string', description: 'What is seen: who, where, what they are doing, their expression, and the camera distance. No spoken words.' }
    },
    required: ['who', 'says', 'scene']
  };
}

function comicSchema() {
  return {
    type: 'object',
    properties: {
      scripts: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            story: { type: 'string' },
            panels: { type: 'array', items: comicPanelSchema() }
          },
          required: ['title', 'story', 'panels']
        }
      }
    },
    required: ['scripts']
  };
}

async function writeComicScripts(opts, story, note = '') {
  return askWriter(opts, [
    'Write five different three-panel comics about the lightest news story of the day.',
    note,
    'Australian spelling. Everyday words. Someone who has not read the news should still understand the joke.',
    'Each spoken line is 14 words or fewer. The last line is 12 words or fewer, plain and dry, and turns the first line on its head.',
    'Do not use jargon. A last line that only repeats official words is not a joke.',
    'The greyhound is the calm one who says the obvious true thing.',
    'All three panels are one place and one moment, with the characters together. Panel 1 sets the scene, panel 2 reacts, panel 3 turns.',
    'Each panel needs scene: who is there, where they are, what they are doing, their expression, and the camera distance. Do not put the spoken line in scene.',
    'Joke about systems and money. Never joke about victims, a real person, someone\'s looks or any group. Take no side in politics.',
    'Characters: the Gaffer, the young woman in the mustard jumper, and the greyhound.',
    'story is the story id. title is a short comic title.',
    'Story id: ' + story.id,
    'Title: ' + story.title,
    'Summary: ' + story.summary,
    'Why: ' + story.why
  ].filter(Boolean).join('\n'), comicSchema());
}

async function scoreComicScripts(opts, story, scripts) {
  return askWriter(opts, [
    'Score each comic script from 1 to 10 for funny, clear and kind.',
    'funny is high only when the last line turns the first line on its head in plain words.',
    'Give a script below 6 for kind if it jokes about victims, a real person, looks or any group, or takes a side in politics.',
    'Return JSON with scores, one entry for each script in the same order: funny, clear and kind.',
    'Story: ' + story.title + '. ' + story.summary,
    JSON.stringify(scripts)
  ].join('\n'), {
    type: 'object',
    properties: {
      scores: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            funny: { type: 'integer' },
            clear: { type: 'integer' },
            kind: { type: 'integer' }
          },
          required: ['funny', 'clear', 'kind']
        }
      }
    },
    required: ['scores']
  });
}

function scoreRows(raw, count) {
  const rows = Array.isArray(raw?.scores) ? raw.scores : [];
  return Array.from({ length: count }, (_, i) => {
    const row = rows[i] || {};
    const funny = Number(row.funny) || 0;
    const clear = Number(row.clear) || 0;
    const kind = Number(row.kind) || 0;
    return { funny, clear, kind, total: funny + clear + kind };
  });
}

function pickScoredScript(scores) {
  let best = -1;
  let bestTotal = -1;
  scores.forEach((row, i) => {
    if (row.funny < 6 || row.clear < 6 || row.kind < 6) return;
    if (row.total > bestTotal) {
      best = i;
      bestTotal = row.total;
    }
  });
  return best;
}

function scriptNotes(scripts) {
  return scripts.map((script, i) => {
    const errors = localComicErrors(script);
    return (i + 1) + '. ' + (script?.title || 'untitled') + (errors.length ? ': ' + errors.join('; ') : '');
  }).join('\n');
}

function scriptRecord(script, ready, scores) {
  const readyIndex = ready.indexOf(script);
  return {
    title: String(script?.title || ''),
    lastLine: String(script?.panels?.[2]?.says || ''),
    localErrors: localComicErrors(script),
    scores: readyIndex >= 0 && scores ? scores[readyIndex] : null
  };
}

function scoreFailureNote(scripts, scores) {
  return scripts.map((script, i) => {
    const row = scores[i] || {};
    const low = ['funny', 'clear', 'kind'].filter(key => (row[key] || 0) < 6);
    return (script.title || 'untitled') + ': funny ' + row.funny + ', clear ' + row.clear + ', kind ' + row.kind
      + (low.length ? ' (below 6 for ' + low.join(', ') + ')' : '');
  }).join('\n');
}

async function collectScripts(opts, story, note) {
  const written = await writeComicScripts(opts, story, note);
  return (Array.isArray(written?.scripts) ? written.scripts : []).map(script => ({ ...script, story: story.id }));
}

async function makeComic(opts, day, count, sheet, pictureLog) {
  if (day.comic?.panels?.length === 3) return day.comic;
  const story = await pickLightStory(opts, day.stories || []);
  if (!story) {
    pictureLog.skipped = 'no light story';
    return null;
  }
  let scripts;
  try { scripts = await collectScripts(opts, story, ''); }
  catch (e) {
    opts.log.error?.('Comic script skipped. ' + redact(e.message || e, opts.apiKey));
    pictureLog.skipped = 'comic scripts could not be written';
    return null;
  }
  let ready = scripts.filter(script => !localComicErrors(script).length);
  if (ready.length < 2) {
    try {
      const again = await collectScripts(opts, story, 'These scripts failed the local checks. Write five new ones, and keep every line within the word limits.\n' + scriptNotes(scripts));
      scripts = scripts.concat(again);
      ready = ready.concat(again.filter(script => !localComicErrors(script).length));
    } catch (e) {
      opts.log.error?.('Comic rewrite skipped. ' + redact(e.message || e, opts.apiKey));
    }
  }
  pictureLog.scripts = scripts.slice(-5).map(script => scriptRecord(script, ready, null));
  if (!ready.length) {
    opts.log.error?.('Comic skipped. No script passed the local checks.');
    pictureLog.skipped = 'no script passed the local checks';
    return null;
  }
  let scores;
  try { scores = scoreRows(await scoreComicScripts(opts, story, ready), ready.length); }
  catch { scores = scoreRows(null, ready.length); }
  pictureLog.scripts = scripts.slice(-5).map(script => scriptRecord(script, ready, scores));
  let best = pickScoredScript(scores);
  if (best < 0) {
    try {
      const again = await collectScripts(opts, story, 'None of the first scripts scored at least 6 for funny, clear and kind.\n' + scoreFailureNote(ready, scores) + '\nWrite five new scripts.');
      const againReady = again.filter(script => !localComicErrors(script).length);
      scripts = again;
      pictureLog.scripts = again.slice(0, 5).map(script => scriptRecord(script, againReady, null));
      if (againReady.length) {
        ready = againReady;
        try { scores = scoreRows(await scoreComicScripts(opts, story, ready), ready.length); }
        catch { scores = scoreRows(null, ready.length); }
        pictureLog.scripts = again.slice(0, 5).map(script => scriptRecord(script, ready, scores));
        best = pickScoredScript(scores);
      }
    } catch (e) {
      opts.log.error?.('Comic rewrite skipped. ' + redact(e.message || e, opts.apiKey));
    }
  }
  if (best < 0) {
    opts.log.error?.('Comic skipped. No script scored at least 6 for funny, clear and kind.');
    pictureLog.skipped = 'no script scored at least 6 for funny, clear and kind';
    return null;
  }
  // Best script first. When a panel fails, the next best one is drawn, as long as three pictures are left today.
  const order = scores.map((row, i) => ({ ...row, i }))
    .filter(row => row.funny >= 6 && row.clear >= 6 && row.kind >= 6)
    .sort((a, b) => b.total - a.total || a.i - b.i)
    .map(row => ready[row.i]);
  for (const script of order) {
    if (MAX_PICTURES_PER_DAY - count.count < 3) {
      pictureLog.skipped = (pictureLog.skipped ? pictureLog.skipped + ', and ' : '') + 'too few of the day\'s ' + MAX_PICTURES_PER_DAY + ' pictures are left for a comic';
      opts.log.error?.('Comic stopped. Too few pictures are left today.');
      return null;
    }
    if (pictureLog.chosen) opts.log.log?.('Trying the next best comic script.');
    pictureLog.chosen = script.title;
    const drawn = await drawComic(opts, day, count, sheet, pictureLog, script, story);
    if (drawn?.stop) return drawn;
    if (drawn) { pictureLog.skipped = null; return drawn; }
  }
  return null;
}

async function drawComic(opts, day, count, sheet, pictureLog, script, story) {
  const panels = [];
  let firstBytes = null;
  for (let i = 0; i < 3; i++) {
    const panel = { who: script.panels[i].who, says: script.panels[i].says, scene: script.panels[i].scene };
    const images = [{ bytes: sheet, mime: 'image/webp' }];
    if (firstBytes) images.push({ bytes: firstBytes, mime: 'image/webp' });
    const drawn = await drawChecked({
      opts, count, prompt: comicPrompt(panel, Boolean(firstBytes)),
      images, aspectRatio: '5:4',
      size: { width: COMIC_WIDTH, height: COMIC_HEIGHT },
      kind: 'comic',
      panel: i + 1,
      checkImages: encoded => {
        const look = [{ bytes: sheet, mime: 'image/webp' }, { bytes: encoded, mime: 'image/webp' }];
        if (firstBytes) look.push({ bytes: firstBytes, mime: 'image/webp' });
        return look;
      }
    });
    if (drawn?.stop) {
      const reason = drawn.limit ? 'the day\'s ' + MAX_PICTURES_PER_DAY + ' pictures ran out' : 'the picture check never answered';
      pictureLog.panels.push({ script: script.title, panel: i + 1, passed: false, reasons: [reason] });
      pictureLog.skipped = reason;
      return { stop: true };
    }
    if (!drawn || drawn.failed || !drawn.bytes) {
      pictureLog.panels.push({ script: script.title, panel: i + 1, passed: false, reasons: [drawn?.reason || 'the panel could not be drawn'] });
      pictureLog.skipped = 'panel ' + (i + 1) + ' failed its picture check (' + (drawn?.reason || 'it could not be drawn') + ')';
      return null;
    }
    pictureLog.panels.push({ script: script.title, panel: i + 1, passed: true, reasons: [] });
    if (i === 0) firstBytes = drawn.bytes;
    const file = drawnComicFile(day.dateISO, i + 1);
    await writeFile(artPath(opts.root, file), drawn.bytes);
    panels.push({
      file: 'data/daily/art/' + file,
      alt: drawn.alt,
      who: panel.who,
      says: panel.says,
      scene: panel.scene
    });
  }
  return { title: script.title, story: story.id, panels };
}

export async function runDailyPictures(opts = {}) {
  const root = opts.root;
  const dateISO = opts.dateISO;
  const log = opts.log || console;
  const apiKey = opts.apiKey;
  const imageKey = opts.imageKey;
  const fetchImpl = opts.fetchImpl || fetch;
  const catalog = opts.catalog || [];
  const dayPath = join(root, 'data/daily', dateISO + '.json');
  const day = await loadJson(dayPath, null);
  if (!day?.stories?.length) {
    log.log?.('Picture stage skipped: stories are not saved yet.');
    return { status: 'skipped', reason: 'no-stories' };
  }

  await tidyOldPictures({ root, dateISO, catalog, log });

  if (!imageKey && !opts.drawImage) {
    return { status: 'skipped', reason: 'no-image-key', day };
  }
  if (!apiKey && !opts.gemini) {
    log.log?.('Picture stage skipped: writing key is missing.');
    return { status: 'skipped', reason: 'no-writing-key', day };
  }
  if (!imageKey && !opts.look && !opts.gemini) {
    log.log?.('Picture stage skipped: picture key is missing.');
    return { status: 'skipped', reason: 'no-image-key', day };
  }

  const count = await loadPictureCount(root, dateISO);
  const pictureLog = { date: dateISO, stories: [], panels: [], scripts: [], chosen: null, skipped: null };
  const work = {
    ...opts, root, dateISO, log, apiKey, imageKey, fetchImpl, catalog,
    imageGemini: opts.drawImage ? null : createImageGemini({ apiKey: imageKey, fetchImpl, log, count, retryDelayMs: opts.retryDelayMs ?? 5000 })
  };
  await mkdir(join(root, 'data/daily/art'), { recursive: true });

  const usedToday = new Set();
  let stopDrawing = false;
  for (const story of day.stories) {
    if (stopDrawing) break;
    const current = String(story.art?.file || '').replace(/^.*\//, '');
    if (isDrawnStoryArt(current, dateISO, story.id) && await readArt(root, current)) {
      usedToday.add(current);
      pictureLog.stories.push({ id: story.id, tried: false, passed: true, reasons: ['already drawn'] });
      continue;
    }
    if (storySad(story)) {
      if (isDrawnStoryArt(current)) await restoreEngraving(root, catalog, story, usedToday);
      if (story.art?.file) usedToday.add(String(story.art.file).replace(/^.*\//, ''));
      pictureLog.stories.push({ id: story.id, tried: false, passed: false, reasons: ['sad story keeps an engraving'] });
      continue;
    }
    const refs = [];
    for (const picture of styleRefs(catalog, story.id)) {
      const bytes = await readArt(root, picture.file);
      if (bytes) refs.push({ bytes, mime: 'image/webp' });
    }
    if (refs.length < 2) {
      log.error?.('Picture stage needs two Cedent engravings as style references.');
      if (story.art?.file) usedToday.add(current);
      continue;
    }
    const drawn = await drawChecked({
      opts: work, count, prompt: storyPrompt(story), images: refs,
      aspectRatio: '16:9',
      size: { width: STORY_WIDTH, height: STORY_HEIGHT, maxBytes: STORY_MAX_BYTES },
      kind: 'story',
      label: story.id
    });
    if (drawn?.stop) {
      stopDrawing = true;
      pictureLog.stories.push({ id: story.id, tried: true, passed: false, reasons: ['picture check never answered'] });
      if (isDrawnStoryArt(current)) await restoreEngraving(root, catalog, story, usedToday);
      if (story.art?.file) usedToday.add(String(story.art.file).replace(/^.*\//, ''));
      await saveJson(dayPath, day);
      log.error?.('Picture check never answered. Drawing stopped for this run.');
      break;
    }
    if (!drawn || drawn.failed || !drawn.bytes) {
      pictureLog.stories.push({ id: story.id, tried: true, passed: false, reasons: [drawn?.reason || 'the picture could not be drawn'] });
      if (isDrawnStoryArt(current)) await restoreEngraving(root, catalog, story, usedToday);
      if (story.art?.file) usedToday.add(String(story.art.file).replace(/^.*\//, ''));
      await saveJson(dayPath, day);
      continue;
    }
    pictureLog.stories.push({ id: story.id, tried: true, passed: true, reasons: [] });
    const file = drawnStoryFile(dateISO, story.id);
    await writeFile(artPath(root, file), drawn.bytes);
    story.art = { file: 'data/daily/art/' + file, alt: drawn.alt, width: STORY_WIDTH, height: STORY_HEIGHT };
    usedToday.add(file);
    await saveJson(dayPath, day);
  }

  const comicOn = opts.comic ?? COMIC_ON;
  if (comicOn && !day.comic && !stopDrawing) {
    const sheet = await readFile(join(root, 'data/daily/comic-reference/characters.webp')).catch(() => null);
    if (sheet) {
      try {
        const comic = await makeComic(work, day, count, sheet, pictureLog);
        if (comic?.stop) {
          stopDrawing = true;
          for (const n of [1, 2, 3]) {
            try { await unlink(artPath(root, drawnComicFile(dateISO, n))); } catch {}
          }
        } else if (comic) day.comic = comic;
        else {
          for (const n of [1, 2, 3]) {
            try { await unlink(artPath(root, drawnComicFile(dateISO, n))); } catch {}
          }
        }
      } catch (e) {
        log.error?.('Comic skipped. ' + redact(e.message || e, apiKey, imageKey));
        delete day.comic;
      }
    }
  }

  await saveJson(dayPath, day);
  await saveJson(join(root, 'data/daily/pictures-log.json'), pictureLog);
  return { status: 'drawn', day, pictures: count.count, log: pictureLog };
}
