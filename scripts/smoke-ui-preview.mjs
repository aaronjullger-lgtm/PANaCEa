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

// Independent answer keys catch mismatches between the public story and the quiz.
const answerKeys = {
  'AV dissociation': ['Complete AV block', 'Junctional escape rhythm'],
  'Iron stores': ['Low ferritin', 'High binding capacity, low transferrin saturation'],
  'Thyroid feedback': ['Thyroid gland', 'The pituitary provides too little TSH stimulation'],
  'Bicarbonate loss': [
    'Normal-gap metabolic acidosis',
    'Loss of bicarbonate-rich intestinal fluid',
  ],
};

const landingHeading = /PANCE prep by clinical concept/i;
const activeCard = '.pc-evidence-layer[aria-hidden="false"]';

async function checkPractice(page, name, storyQuestions) {
  const opener = page.getByRole('button', { name: 'Try a practice case', exact: true }).first();
  await opener.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  for (const [index, answer] of answerKeys[name].entries()) {
    await dialog.getByRole('group', { name: storyQuestions[index], exact: true }).waitFor();
    const correct = dialog.getByRole('radio', { name: answer, exact: true });
    await correct.waitFor();
    if (index === 0) {
      await correct.check();
    } else {
      const first = dialog.getByRole('radio').first();
      const choice =
        (await first.inputValue()) === answer ? dialog.getByRole('radio').nth(1) : first;
      await choice.check();
    }
    await dialog.getByRole('button', { name: 'Check answer' }).click();
    const expected = (index === 0 ? 'Correct. ' : 'The best answer is ') + answer + '.';
    await dialog.getByRole('status').getByText(expected, { exact: true }).waitFor();
    const explanation = await dialog.getByRole('status').locator('p').innerText();
    if (explanation.length < 20) throw new Error('Missing answer explanation');
    await dialog
      .getByRole('button', { name: index === 0 ? 'Try the next case' : 'See the connection' })
      .click();
  }
  await dialog.getByRole('heading', { name, exact: true }).waitFor();
  await dialog.getByText(/missed question/i).waitFor();
  await dialog.locator('.pc-practice-source a[href^="https://"]').waitFor();
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  if (!(await opener.evaluate((node) => node === document.activeElement))) {
    throw new Error('Focus did not return to the practice button');
  }
}

async function checkDesktopWalkthrough(page) {
  const chapters = page.getByRole('navigation', { name: 'Story chapters' });
  const card = page.locator(activeCard);
  const seen = new Set();
  for (let i = 0; i < Object.keys(answerKeys).length; i++) {
    const name = (await page.locator('.pc-desktop-art .pcs-plaque-name').innerText()).trim();
    if (!Object.hasOwn(answerKeys, name) || seen.has(name))
      throw new Error('Unexpected case rotation: ' + name);
    seen.add(name);
    const plaque = page.getByRole('group', { name: 'Clinical concept: ' + name, exact: true });
    const original = await plaque.elementHandle();
    const questions = [await card.locator('.pc-question').innerText()];
    try {
      for (const chapter of ['Second case', 'Review timing', 'Study queue', 'First case']) {
        const control = chapters.getByRole('button', { name: new RegExp(chapter, 'i') });
        await control.click();
        await chapters
          .getByRole('button', { name: new RegExp(chapter, 'i'), current: 'step' })
          .waitFor();
        if (chapter === 'Second case') {
          questions.push(await card.locator('.pc-question').innerText());
          if (questions[0] === questions[1])
            throw new Error('The second case reused the first question');
        } else if (chapter === 'Review timing') {
          await card.getByText('Example learner', { exact: true }).waitFor();
          await card.getByText('Response time', { exact: true }).waitFor();
        } else if (chapter === 'Study queue') {
          await card.getByText('Example queue', { exact: true }).waitFor();
          const queueConcept = await card.locator('strong').innerText();
          if (!queueConcept.endsWith(' / ' + name))
            throw new Error('Queue lost the selected concept');
        } else {
          await card.getByText(questions[0], { exact: true }).waitFor();
        }
        if (!(await plaque.evaluate((node, first) => node === first, original))) {
          throw new Error('Concept element was replaced at ' + chapter);
        }
      }
      await checkPractice(page, name, questions);
    } finally {
      await original.dispose();
    }
    if (seen.size < Object.keys(answerKeys).length) {
      await card.getByRole('button', { name: 'Shuffle case' }).click();
      await plaque.waitFor({ state: 'detached' });
    } else {
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.locator('.pc-desktop-art .pcs-plaque-name').waitFor();
      if ((await page.locator('.pc-desktop-art .pcs-plaque-name').innerText()) === name) {
        throw new Error('Reload immediately repeated the previous topic');
      }
    }
  }
}

async function checkReferences(page) {
  for (const [section, href] of [
    ['Study tools', '#pc-product'],
    ['Learning science', '#pc-science'],
  ]) {
    const link = page
      .getByRole('navigation', { name: 'Primary' })
      .getByRole('link', { name: section, exact: true });
    if ((await link.getAttribute('href')) !== href)
      throw new Error('Broken destination: ' + section);
    await link.click();
    await page.waitForFunction((hash) => location.hash === hash, href);
    await page.locator(href).getByRole('heading').first().waitFor();
  }
  for (const url of [
    'https://pubmed.ncbi.nlm.nih.gov/16719566/',
    'https://link.springer.com/article/10.1007/s10459-023-10274-3',
  ]) {
    await page
      .locator('#pc-science')
      .locator('a[href="' + url + '"]')
      .waitFor();
  }
}

async function checkMobileFlow(page, reducedMotion) {
  const story = page.locator('#pc-story');
  const first = story.locator('#first-case');
  const last = story.locator('#review-queue');
  const questions = [
    await first.locator('.pc-question').innerText(),
    await story.locator('#next-case .pc-question').innerText(),
  ];
  const plaqueName = (await story.locator('.pcs-plaque-name').first().innerText()).trim();
  if (!Object.hasOwn(answerKeys, plaqueName)) throw new Error('Unknown concept on mobile');
  await story.locator('#review-timing').getByText('Example learner', { exact: true }).waitFor();
  if (!(await last.locator('.pc-file-body strong').innerText()).endsWith(' / ' + plaqueName)) {
    throw new Error('Queue and opening concept differ on mobile');
  }
  if (reducedMotion) {
    for (let i = 0; i < 4; i++) {
      const frame = story.locator('[data-flow-chapter="' + i + '"]');
      await frame
        .locator('[data-story-stage="' + i + '"]')
        .getByRole('group', { name: 'Clinical concept: ' + plaqueName })
        .waitFor();
    }
    if (await story.locator('.pc-mobile-art').count())
      throw new Error('Sticky mobile animation present in reduced motion');
  } else {
    const stage = story.locator('.pc-mobile-art .pcs-stage');
    await page.locator('#pc-product').scrollIntoViewIfNeeded();
    await story.locator('.pc-mobile-art [data-story-stage="3"]').waitFor();
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await story.locator('.pc-mobile-art [data-story-stage="0"]').waitFor();
    await stage.getByRole('group', { name: 'Clinical concept: ' + plaqueName }).waitFor();
  }
  await checkPractice(page, plaqueName, questions);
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
