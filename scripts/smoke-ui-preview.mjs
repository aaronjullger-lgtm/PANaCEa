#!/usr/bin/env node

import { spawn } from 'node:child_process';
import http from 'node:http';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const port = Number(process.env.PANACEA_SMOKE_PORT ?? 4173);
const host = process.env.PANACEA_SMOKE_HOST ?? '127.0.0.1';
const baseUrl = `http://${host}:${port}`;
const viteCliPath = fileURLToPath(new URL('../node_modules/vite/bin/vite.js', import.meta.url));

// These answer keys and clinical references are independent of the page's case bank.
const cases = {
  'av-dissociation': {
    name: 'AV dissociation',
    system: 'Cardiology',
    answers: ['Complete AV block', 'Junctional escape rhythm'],
    source:
      'https://www.merckmanuals.com/professional/cardiovascular-disorders/specific-cardiac-arrhythmias/atrioventricular-block',
  },
  'iron-deficiency': {
    name: 'Iron stores',
    system: 'Hematology',
    answers: ['Iron deficiency', 'High binding capacity, low transferrin saturation'],
    source:
      'https://www.merckmanuals.com/professional/hematology/anemias-caused-by-deficient-erythropoiesis/iron-deficiency-anemia',
  },
  'thyroid-feedback': {
    name: 'Thyroid feedback',
    system: 'Endocrinology',
    answers: ['Thyroid gland', 'The pituitary provides too little TSH stimulation'],
    source: 'https://www.thyroid.org/thyroid-function-tests/',
  },
  'bicarbonate-loss': {
    name: 'Bicarbonate loss',
    system: 'Nephrology',
    answers: ['Normal-gap metabolic acidosis', 'Loss of bicarbonate-rich intestinal fluid'],
    source:
      'https://www.msdmanuals.com/professional/nephrology/acid-base-regulation-and-disorders/metabolic-acidosis',
  },
};

async function requireFocus(locator, message) {
  await locator
    .and(locator.page().locator(':focus'))
    .waitFor({ timeout: 2000 })
    .catch(() => {
      throw new Error(message);
    });
}

async function noTopicSwitcher(container) {
  const switches = container.getByRole('button', {
    name: /shuffle|switch topic|another topic|change (?:case|topic)/i,
    includeHidden: true,
  });
  if (await switches.count()) throw new Error('Public walkthrough exposes a manual topic switch');
}

async function readVisit(page) {
  const firstStage = page.locator('#pc-story .pcs-stage').first();
  await firstStage.waitFor();
  const id = await firstStage.getAttribute('data-concept');
  if (!Object.hasOwn(cases, id)) throw new Error('Unknown public case: ' + id);
  await noTopicSwitcher(page);
  return { ...cases[id], id };
}

async function chooseWithKeyboard(page, control) {
  await control.focus();
  await page.keyboard.press('Space');
}

async function answerInDialog(page, dialog, answer, correct) {
  const options = dialog.getByRole('radio');
  const expected = dialog.getByRole('radio', { name: answer, exact: true });
  await expected.waitFor();
  const incorrect =
    (await options.first().inputValue()) === answer ? options.nth(1) : options.first();
  const selected = correct ? expected : incorrect;
  await chooseWithKeyboard(page, selected);
  await dialog.getByRole('button', { name: 'Check answer' }).click();
  await expectFeedback(dialog, answer, correct);
}

async function expectFeedback(scope, answer, correct) {
  const message = (correct ? 'Correct. ' : 'The best answer is ') + answer + '.';
  await scope.getByRole('status').getByText(message, { exact: true }).waitFor();
  const explanation = await scope.getByRole('status').locator('p').innerText();
  if (explanation.trim().length < 20) throw new Error('Missing clinical explanation for ' + answer);
}

async function checkPractice(page, visit, inlineCorrect, opener) {
  await opener.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  await dialog.waitFor();
  await requireFocus(dialog.getByRole('heading').first(), 'Practice did not focus its heading');
  await noTopicSwitcher(dialog);
  await expectFeedback(dialog, visit.answers[0], inlineCorrect);
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  await requireFocus(opener, 'Closing the demo did not restore focus');
  await page.keyboard.press('Enter');
  await dialog.getByRole('button', { name: 'Try the next case' }).click();
  await answerInDialog(page, dialog, visit.answers[1], !inlineCorrect);
  await dialog.getByRole('button', { name: 'See the connection' }).click();
  await dialog.getByRole('heading', { name: visit.name, exact: true }).waitFor();
  await dialog.locator('a[href="' + visit.source + '"]').waitFor();
  await noTopicSwitcher(dialog);
  await dialog.getByRole('button', { name: 'See my example review' }).click();
  await dialog.waitFor({ state: 'hidden' });
}

async function checkMixedPatientQueue(page) {
  const product = page.locator('#pc-product');
  const queue = product.getByRole('group', { name: 'Example patient queue' });
  const examples = [
    {
      label: /Getting winded on the stairs/,
      finding: /heavy|heavier/i,
      possibility: /iron.deficiency anemia/i,
      source: 'https://www.nhlbi.nih.gov/health/anemia/iron-deficiency-anemia',
    },
    {
      label: /Waking up short of breath/,
      finding: /ankles/i,
      possibility: /heart failure/i,
      source: 'https://www.nhlbi.nih.gov/health/heart-failure/symptoms',
    },
    {
      label: /Struggling to finish a run/,
      finding: /wheez/i,
      possibility: /asthma/i,
      source: 'https://www.nhlbi.nih.gov/health/asthma/diagnosis',
    },
  ];
  await queue.waitFor();
  if ((await queue.getByRole('button').count()) !== examples.length)
    throw new Error('Expected three different patients in the mixed session');
  for (const { label, finding, possibility, source } of examples) {
    const patient = queue.getByRole('button', { name: label });
    await chooseWithKeyboard(page, patient);
    await queue.getByRole('button', { name: label, pressed: true }).waitFor();
    if ((await queue.getByRole('button', { pressed: true }).count()) !== 1)
      throw new Error('The queue selected more than one history');
    const panelId = await patient.getAttribute('aria-controls');
    if (!panelId) throw new Error('The selected patient does not identify its history panel');
    const history = product.locator('[id="' + panelId + '"]');
    await history.getByText(finding).first().waitFor();
    const disclosure = history.locator('details');
    const summary = disclosure.locator('summary').filter({ hasText: 'Compare the possibilities' });
    await summary.waitFor();
    if (await disclosure.evaluate((node) => node.open))
      throw new Error('A new patient arrived with its reasoning already open');
    if (await history.getByText(possibility).first().isVisible())
      throw new Error('The mixed-case history gave away its explanation');
    await summary.focus();
    await page.keyboard.press('Enter');
    await disclosure.locator('p').filter({ hasText: possibility }).waitFor();
    await disclosure.locator('a[href="' + source + '"]').waitFor();
  }
}

async function checkReferences(page) {
  const product = page.locator('#pc-product');
  const science = page.locator('#pc-science');
  for (const hash of ['#pc-product', '#pc-science', '#pc-clinical-training']) {
    const primary = page.getByRole('navigation', { name: 'Primary', exact: true });
    await primary.locator('a[href="' + hash + '"]').click();
    await page.waitForFunction((hash) => location.hash === hash, hash);
    await page.locator(hash).getByRole('heading').first().waitFor();
  }
  const modes = product.getByRole('group', { name: 'Practice mode' });
  const matrix = product.getByRole('table', { name: 'Example case mix' });
  for (const [name, size] of [
    ['Core practice', 12],
    ['System drill', 6],
    ['Condition drill', 3],
  ]) {
    const option = modes.getByRole('radio', { name, exact: true });
    await chooseWithKeyboard(page, option);
    if (!(await option.isChecked())) throw new Error('Practice mode failed to select ' + name);
    if ((await matrix.getByRole('button').count()) !== size)
      throw new Error('Wrong case mix for ' + name);
    if (name === 'Core practice') {
      const asthma = matrix.getByRole('button', { name: 'Asthma, Treatment' });
      await asthma.focus();
      await page.keyboard.press('Enter');
      await product
        .getByRole('status')
        .getByText(/Asthma.*Treatment/)
        .waitFor();
    } else {
      await product
        .getByRole('status')
        .getByText(/Heart failure.*Treatment/)
        .waitFor();
    }
  }
  await science
    .locator('a[href="https://link.springer.com/article/10.1007/s10459-023-10274-3"]')
    .waitFor();
  const detail = science.getByText('How far apart should reviews be?', { exact: true });
  const source = science.locator('a[href="https://pubmed.ncbi.nlm.nih.gov/16719566/"]');
  await detail.focus();
  await page.keyboard.press('Enter');
  await source.waitFor();
  await page.keyboard.press('Enter');
  await source.waitFor({ state: 'hidden' });
  const interleaving = science
    .locator('details')
    .filter({ has: page.getByText('What does mixing cases help you practice?', { exact: true }) });
  await interleaving.locator('summary').focus();
  await page.keyboard.press('Enter');
  for (const paper of ['12652166', '27072443']) {
    await interleaving
      .locator('a[href="https://pubmed.ncbi.nlm.nih.gov/' + paper + '/"]')
      .waitFor();
  }
  const roadmap = page.getByRole('region', { name: 'Planned practice formats', exact: true });
  for (const format of [
    'Live OSCE encounters',
    'Imaging mini-games',
    'Diagnostic-testing mini-games',
  ]) {
    await roadmap.getByText(format, { exact: true }).waitFor();
  }
  const signUp = page.getByRole('button', { name: 'Create an account', exact: true });
  await signUp.focus();
  await page.keyboard.press('Enter');
  const auth = page.getByRole('dialog', { name: 'Create your PANaCEa account' });
  await auth.waitFor();
  await page.keyboard.press('Escape');
  await auth.waitFor({ state: 'hidden' });
  await requireFocus(signUp, 'Signup did not return focus');
}

const landingHeading = /^What[’']s worth studying after a long shift\?$/i;
const chapterLabels = ['Case 1', 'Case 2', 'Review timing', 'Study queue'];
const flowIds = ['first-case', 'next-case', 'review-timing', 'review-queue'];

async function scrollToChapter(page, visit, index, expectConcept = index > 0) {
  const story = page.locator('#pc-story');
  await story.evaluate(
    (section, { index, id }) => {
      const mast = document.querySelector('.pc-header').getBoundingClientRect().height;
      const pin = section.querySelector('.pc-pin');
      const frame = section.querySelector('#' + id);
      let top;
      if (pin) {
        const travel = section.offsetHeight - pin.offsetHeight;
        top = section.getBoundingClientRect().top + (travel * index) / 3 - mast;
      } else {
        const stageHeight =
          section.querySelector('.pc-mobile-art')?.getBoundingClientRect().height ?? 0;
        top = frame.getBoundingClientRect().top - mast - stageHeight - 8;
      }
      window.scrollTo({ top: window.scrollY + top, behavior: 'instant' });
    },
    { index, id: flowIds[index] }
  );
  await page.waitForFunction(
    ({ index }) => document.querySelector('#pc-story')?.dataset.activeChapter === String(index),
    { index }
  );
  const stage = story
    .locator('[data-story-stage="' + index + '"][data-concept="' + visit.id + '"]')
    .first();
  await stage.waitFor();
  if (index < 2) {
    await stage.getByRole('group', { name: /^Clinical evidence:/ }).waitFor();
  }
  const concept = stage.getByRole('group', {
    name: 'Clinical concept: ' + visit.name,
    exact: true,
  });
  if (expectConcept) await concept.waitFor();
  else if (await concept.count())
    throw new Error('The clinical artwork revealed the concept before an answer');
}

async function answerInline(page, index, answer, correct) {
  const group = page.getByRole('group', { name: 'Answer case ' + index, exact: true });
  const options = group.getByRole('button');
  const expected = group.getByRole('button', { name: answer, exact: true });
  await expected.waitFor();
  const names = await options.allTextContents();
  if (names.length !== 3) throw new Error('Expected three choices for inline case ' + index);
  const selected = correct
    ? expected
    : options.nth(names.findIndex((name) => !name.includes(answer)));
  await selected.focus();
  await page.keyboard.press('Enter');
  await checkInlineVerdict(page, index, answer, correct);
  await requireFocus(
    page.locator('[data-verdict="' + (index - 1) + '"]'),
    'Keyboard focus was lost after the inline answer'
  );
}

async function checkInlineVerdict(page, index, answer, correct) {
  const verdict = page.locator('[data-verdict="' + (index - 1) + '"]');
  await verdict.getByText(correct ? /^Correct\b/ : /^Best answer\b/).waitFor();
  await verdict.getByText(answer, { exact: true }).waitFor();
  const clue = await verdict.locator('p').last().innerText();
  if (clue.trim().length < 20) throw new Error('Missing inline explanation for ' + answer);
}

async function checkVisit(page, visit, inlineCorrect, finishInline) {
  await scrollToChapter(page, visit, 0);
  await page.getByRole('heading', { level: 1, name: landingHeading }).waitFor();
  const opening = page
    .locator('[data-scene-heading="0"]')
    .and(page.getByRole('heading', { level: 2 }));
  await opening.waitFor();
  const firstQuestion = (await opening.innerText()).trim();
  if (!firstQuestion.endsWith('?')) throw new Error('The opening is missing its clinical question');
  const opener = page.getByRole('button', { name: 'Try a sample case', exact: true });
  const scene = page.locator('.pc-scene-head').filter({ has: opening });
  if ((await scene.innerText()).includes(visit.system))
    throw new Error('The unanswered case is labeled with its specialty');
  if (await page.locator('[data-verdict="0"] [data-result-system]').isVisible())
    throw new Error('The inline feedback revealed the specialty before the first answer');
  await opener.click();
  const freshDialog = page.getByRole('dialog');
  await freshDialog.getByText('Patient practice', { exact: true }).waitFor();
  if ((await freshDialog.innerText()).includes(visit.system))
    throw new Error('The fresh practice dialog revealed the specialty');
  await page.keyboard.press('Escape');
  await freshDialog.waitFor({ state: 'hidden' });
  await scrollToChapter(page, visit, 1, false);
  await scrollToChapter(page, visit, 0);
  await answerInline(page, 1, visit.answers[0], inlineCorrect);
  await page
    .locator('[data-verdict="0"] [data-result-system]')
    .filter({ hasText: visit.system })
    .waitFor();
  if (finishInline) {
    await scrollToChapter(page, visit, 1);
    await answerInline(page, 2, visit.answers[1], !inlineCorrect);
    await opener.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('heading', { name: visit.name, exact: true }).waitFor();
    await dialog.locator('a[href="' + visit.source + '"]').waitFor();
    await noTopicSwitcher(dialog);
    await dialog.getByRole('button', { name: 'See my example review' }).click();
    await dialog.waitFor({ state: 'hidden' });
  } else {
    await checkPractice(page, visit, inlineCorrect, opener);
  }
  const story = page.locator('#pc-story');
  await page.waitForFunction(
    () => document.querySelector('#pc-story')?.dataset.activeChapter === '3'
  );
  for (const index of [0, 1, 2, 3, 0]) {
    await scrollToChapter(page, visit, index);
    if (index < 2) {
      await checkInlineVerdict(
        page,
        index + 1,
        visit.answers[index],
        index === 0 ? inlineCorrect : !inlineCorrect
      );
    } else if (index === 2) {
      const log = story.getByLabel('Answers in this demo');
      for (const [patient, correct] of [
        [1, inlineCorrect],
        [2, !inlineCorrect],
      ]) {
        const entry = log.locator('div').filter({ hasText: 'Patient ' + patient });
        await entry.getByText(correct ? 'Recalled' : 'Missed', { exact: true }).waitFor();
      }
    }
  }
  if ((await opening.innerText()).trim() !== firstQuestion)
    throw new Error('The opening changed during this visit');
  await noTopicSwitcher(page);
}

async function checkDesktopWalkthrough(page) {
  const seen = new Set();
  for (let i = 0; i < Object.keys(cases).length; i++) {
    if (i) await page.reload({ waitUntil: 'domcontentloaded' });
    const visit = await readVisit(page);
    if (seen.has(visit.id)) throw new Error('Case repeated before the cycle finished: ' + visit.id);
    seen.add(visit.id);
    await checkVisit(page, visit, i % 2 === 0, i % 2 === 1);
    const nav = page.getByRole('navigation', { name: 'Story chapters' });
    for (const index of [1, 2, 3, 0]) {
      const label = new RegExp(chapterLabels[index], 'i');
      await nav.getByRole('button', { name: label }).focus();
      await page.keyboard.press('Enter');
      await nav.getByRole('button', { name: label, current: 'step' }).waitFor();
    }
    if (i === Object.keys(cases).length - 1) {
      await page.reload({ waitUntil: 'domcontentloaded' });
      if ((await readVisit(page)).id === visit.id)
        throw new Error('Reload repeated the last case across cycles');
    }
  }
}

async function checkMobileFlow(page, reducedMotion) {
  const visit = await readVisit(page);
  const story = page.locator('#pc-story');
  if (reducedMotion) {
    if (await story.locator('.pc-mobile-art').count())
      throw new Error('Reduced-motion page contains a sticky animation');
    if ((await story.locator('[data-flow-chapter]').count()) !== 4)
      throw new Error('Missing static chapter');
  }
  await checkVisit(page, visit, reducedMotion, true);
  const menu = page.locator('summary[aria-label="Navigation menu"]');
  await menu.focus();
  await page.keyboard.press('Enter');
  const nav = page.getByRole('navigation', { name: 'Mobile navigation' });
  await nav.locator('a[href="#pc-clinical-training"]').click();
  await page.waitForFunction(() => location.hash === '#pc-clinical-training');
  await page.getByRole('region', { name: 'Planned practice formats' }).waitFor();
  await nav.waitFor({ state: 'hidden' });
}

const routes = [
  {
    name: 'landing-desktop',
    path: '/',
    viewport: { width: 1440, height: 1100 },
    heading: landingHeading,
    forbidModelRequests: true,
    checkHorizontalOverflow: true,
    assertions: [
      {
        description: 'four clinical pairs, persistent concept, answer feedback, and return visit',
        check: checkDesktopWalkthrough,
      },
      { description: 'study tools and learning science links', check: checkReferences },
      {
        description: 'three mixed patient histories and their clinical reasoning',
        check: checkMixedPatientQueue,
      },
    ],
  },
  ...['no-preference', 'reduce'].map((motion) => ({
    name: motion === 'reduce' ? 'landing-mobile-reduced-motion' : 'landing-mobile',
    path: '/',
    viewport: { width: 390, height: 844 },
    reducedMotion: motion,
    heading: landingHeading,
    forbidModelRequests: true,
    checkHorizontalOverflow: true,
    assertions: [
      {
        description: 'mobile walkthrough, case continuity, and keyboard practice',
        check: (page) => checkMobileFlow(page, motion === 'reduce'),
      },
      {
        description: 'three mixed patient histories and their clinical reasoning',
        check: checkMixedPatientQueue,
      },
    ],
  })),
  {
    name: 'protected-study-route',
    path: '/study',
    viewport: { width: 1280, height: 900 },
    heading: /Sign in to open your adaptive study plan|PANCE readiness command center/i,
    forbidModelRequests: true,
  },
  {
    name: 'protected-visualizer-route',
    path: '/visualizer',
    viewport: { width: 1280, height: 900 },
    heading:
      /Sign in to open the anatomy visualizer|This workspace is not part of the beta yet|Generate anatomy visuals built for recall/i,
    forbidModelRequests: true,
  },
];

function requestUrl(url) {
  return new Promise((resolve, reject) => {
    const request = http.get(url, (response) => {
      response.resume();
      response.on('end', () => resolve(response.statusCode ?? 0));
    });
    request.on('error', reject);
    request.setTimeout(1000, () => {
      request.destroy(new Error(`Timed out waiting for ${url}`));
    });
  });
}

async function waitForPreview(url) {
  const started = Date.now();
  let lastError;

  while (Date.now() - started < 30000) {
    if (previewExit) {
      throw new Error(
        `Preview server exited before becoming ready (${formatPreviewExit(previewExit)}).${previewOutputTail()}`
      );
    }

    try {
      const status = await requestUrl(url);
      if (status >= 200 && status < 500) return;
    } catch (error) {
      lastError = error;
    }
    await Promise.race([delay(500), previewExitPromise]);
  }

  throw new Error(
    `Preview server did not become ready at ${url}: ${lastError?.message ?? 'unknown error'}.${previewOutputTail()}`
  );
}

function mockApiBody(pathname) {
  if (pathname.includes('/api/content')) return [];
  if (pathname.includes('/api/drugs')) return [];
  if (pathname.includes('/api/user')) return { data: null };
  if (pathname.includes('/api/dashboard')) return { data: null };
  if (pathname.includes('/api/today-plan')) return { data: null };
  return { data: null, ok: true };
}

function isAllowedFailedResponse(url) {
  return (
    url.includes('clerk.') ||
    url.includes('/npm/@clerk/') ||
    url.includes('clerk.accounts') ||
    url.includes('clerk.dev') ||
    url.includes('clerk.com')
  );
}

const previewOutput = [];
const previewOutputLimit = 80;

function rememberPreviewOutput(chunk, destination) {
  const text = chunk.toString();
  const lines = text
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => `[${destination}] ${line}`);

  previewOutput.push(...lines);
  if (previewOutput.length > previewOutputLimit) {
    previewOutput.splice(0, previewOutput.length - previewOutputLimit);
  }

  if (process.env.PANACEA_SMOKE_DEBUG === 'true') {
    const stream = destination === 'stderr' ? process.stderr : process.stdout;
    stream.write(chunk);
  }
}

function previewOutputTail() {
  if (previewOutput.length === 0) return '';
  return `\nPreview output:\n${previewOutput.join('\n')}`;
}

function formatPreviewExit(exit) {
  if (!exit) return 'unknown exit';
  if (exit.signal) return `signal ${exit.signal}`;
  return `code ${exit.code ?? 'unknown'}`;
}

const preview = spawn(
  process.execPath,
  [viteCliPath, 'preview', '--host', host, '--port', String(port), '--strictPort'],
  {
    cwd: process.cwd(),
    env: { ...process.env },
    stdio: ['ignore', 'pipe', 'pipe'],
  }
);

let previewExit;
const previewExitPromise = new Promise((resolve) => {
  preview.once('exit', (code, signal) => {
    previewExit = { code, signal };
    resolve(previewExit);
  });
});

preview.stdout.on('data', (chunk) => {
  rememberPreviewOutput(chunk, 'stdout');
});

preview.stderr.on('data', (chunk) => {
  rememberPreviewOutput(chunk, 'stderr');
});

let browser;

async function stopPreview() {
  if (previewExit) return;

  preview.kill('SIGTERM');
  const stopped = await Promise.race([previewExitPromise, delay(3000).then(() => 'timeout')]);
  if (stopped !== 'timeout') return;

  preview.kill('SIGKILL');
  await Promise.race([previewExitPromise, delay(1000)]);
}

try {
  await waitForPreview(baseUrl);
  browser = await chromium.launch({
    headless: true,
    channel: process.env.PANACEA_SMOKE_BROWSER_CHANNEL,
  });

  const results = [];

  for (const route of routes) {
    const page = await browser.newPage({ viewport: route.viewport });
    page.setDefaultTimeout(6000);
    const pageErrors = [];
    const consoleErrors = [];
    const failedResponses = [];
    const forbiddenModelRequests = [];
    const headingFailures = [];
    const assertionFailures = [];
    const assertionsPassed = [];

    await page.route('**/api/**', async (requestRoute) => {
      const requestUrlValue = new URL(requestRoute.request().url());
      await requestRoute.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(mockApiBody(requestUrlValue.pathname)),
      });
    });

    if (route.reducedMotion) {
      await page.emulateMedia({ reducedMotion: route.reducedMotion });
    }

    page.on('pageerror', (error) => pageErrors.push(error.message));
    page.on('console', (message) => {
      const text = message.text();
      if (message.type() === 'error' && !text.startsWith('Failed to load resource')) {
        consoleErrors.push(text);
      }
    });
    page.on('response', (response) => {
      const status = response.status();
      const url = response.url();
      if (status >= 400 && !isAllowedFailedResponse(url)) {
        failedResponses.push(`${status} ${url}`);
      }
    });
    page.on('request', (request) => {
      const url = request.url();
      if (route.forbidModelRequests && /\.(?:glb|gltf)(?:[?#].*)?$/i.test(url)) {
        forbiddenModelRequests.push(url);
      }
    });

    await page.goto(`${baseUrl}${route.path}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    try {
      await page.getByRole('heading', { name: route.heading }).first().waitFor({ timeout: 15000 });
    } catch (error) {
      headingFailures.push(`Expected heading ${route.heading}: ${error.message}`);
    }
    await page
      .locator('main, [role="main"], body')
      .first()
      .waitFor({ state: 'visible', timeout: 5000 });

    for (const assertion of route.assertions ?? []) {
      try {
        if (assertion.check) {
          await assertion.check(page);
        } else if (assertion.selector) {
          await page
            .locator(assertion.selector)
            .first()
            .waitFor({ state: 'visible', timeout: 5000 });
        } else if (assertion.text) {
          await page.getByText(assertion.text).first().waitFor({ timeout: 5000 });
        }
        assertionsPassed.push(assertion.description);
      } catch (error) {
        assertionFailures.push(`${assertion.description}: ${error.message}`);
      }
    }

    await page.waitForTimeout(600);

    const hasHorizontalOverflow = route.checkHorizontalOverflow
      ? await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2)
      : false;

    results.push({
      route: route.name,
      heading: await page.locator('h1').first().textContent(),
      assertionsPassed,
      headingFailures,
      assertionFailures,
      forbiddenModelRequests,
      hasHorizontalOverflow,
      pageErrors,
      consoleErrors,
      failedResponses,
    });

    await page.close();
  }

  const failures = results.filter(
    (result) =>
      result.pageErrors.length > 0 ||
      result.consoleErrors.length > 0 ||
      result.failedResponses.length > 0 ||
      result.headingFailures.length > 0 ||
      result.assertionFailures.length > 0 ||
      result.forbiddenModelRequests.length > 0 ||
      result.hasHorizontalOverflow
  );

  console.log(JSON.stringify({ baseUrl, results }, null, 2));

  if (failures.length > 0) {
    throw new Error(`UI smoke found ${failures.length} route(s) with errors.`);
  }
} finally {
  await browser?.close();
  await stopPreview();
}
