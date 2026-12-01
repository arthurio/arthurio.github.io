import { expect, test, type Page } from '@playwright/test';
import { openSite as openRaw, runCommand } from './helpers';

/** Open the site and clear the welcome banner so only ascii output is in the log. */
async function openSite(page: Page): Promise<void> {
  await openRaw(page);
  await runCommand(page, 'clear');
  await expect(page.locator('#terminal-output > div')).toHaveCount(0);
}

const out = (page: Page) => page.locator('#terminal-output');

const noOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test.describe('ascii command', () => {
  for (const cmd of ['ascii', 'ascii list']) {
    test(`"${cmd}" lists categories and usage`, async ({ page }) => {
      await openSite(page);
      await runCommand(page, cmd);
      await expect(out(page).locator('.line-heading')).toHaveText('ASCII art:');
      await expect(out(page)).toContainText('company: modelcode, notivize');
      await expect(out(page)).toContainText('software: terminal, python, typescript, git');
      await expect(out(page)).toContainText('devops: docker, kubernetes, pipeline');
      await expect(out(page)).toContainText('security: lock, shield, skull');
      await expect(out(page).locator('.line-dim')).toHaveText('usage: ascii [name|list|category]');
    });
  }

  for (const [name, heading] of [
    ['modelcode', 'modelcode (company)'],
    ['notivize', 'notivize (company)'],
    ['docker', 'docker (devops)'],
    ['skull', 'skull (security)'],
  ] as const) {
    test(`ascii ${name} prints heading and art`, async ({ page }) => {
      await openSite(page);
      await runCommand(page, `ascii ${name}`);
      await expect(out(page).locator('.line-heading')).toHaveText(heading);
      expect(await out(page).locator('.line-art').count()).toBeGreaterThan(0);
    });
  }

  test('names are case-insensitive', async ({ page }) => {
    await openSite(page);
    await runCommand(page, 'ascii DOCKER');
    await expect(out(page).locator('.line-heading')).toHaveText('docker (devops)');
  });

  const counts: Record<string, number> = { company: 11, software: 28, devops: 19, security: 26 };
  for (const [category, count] of Object.entries(counts)) {
    test(`ascii ${category} prints every piece in the category`, async ({ page }) => {
      await openSite(page);
      await runCommand(page, `ascii ${category}`);
      await expect(out(page).locator('.line-art')).toHaveCount(count);
      const headings = out(page).locator('.line-heading');
      expect(await headings.count()).toBeGreaterThanOrEqual(2);
      await expect(headings.first()).toContainText(`(${category})`);
    });
  }

  test('unknown name shows an error and usage', async ({ page }) => {
    await openSite(page);
    await runCommand(page, 'ascii nope');
    await expect(out(page).locator('.line-error')).toHaveText("ascii: unknown art 'nope'");
    await expect(out(page).locator('.line-dim')).toHaveText('usage: ascii [name|list|category]');
    await expect(out(page).locator('.line-art')).toHaveCount(0);
  });

  test('help documents ascii between matrix and theme', async ({ page }) => {
    await openSite(page);
    await runCommand(page, 'help');
    const text = await out(page).innerText();
    expect(text).toContain('ascii [name|list|category]');
    expect(text).toContain('show ASCII art (software, devops, security, logos)');
    const a = text.indexOf('matrix [');
    const b = text.indexOf('ascii [name|list|category]');
    const c = text.indexOf('theme');
    expect(a).toBeLessThan(b);
    expect(b).toBeLessThan(c);
  });

  test('Tab after "ascii " lists candidates and keeps the input', async ({ page }) => {
    await openSite(page);
    const input = page.locator('#terminal-input');
    await input.fill('ascii ');
    await input.press('Tab');
    await expect(input).toHaveValue('ascii ');
    for (const n of ['company', 'devops', 'list', 'modelcode', 'notivize', 'skull', 'typescript']) {
      await expect(out(page)).toContainText(n);
    }
  });

  test('Tab completes a unique prefix', async ({ page }) => {
    await openSite(page);
    const input = page.locator('#terminal-input');
    await input.fill('ascii mod');
    await input.press('Tab');
    await expect(input).toHaveValue('ascii modelcode ');
  });

  test('Tab completes the command name', async ({ page }) => {
    await openSite(page);
    const input = page.locator('#terminal-input');
    await input.fill('asc');
    await input.press('Tab');
    await expect(input).toHaveValue('ascii ');
  });

  test('art lines never wrap and the page does not overflow', async ({ page }) => {
    await openSite(page);
    for (const cmd of ['ascii modelcode', 'ascii notivize', 'ascii pipeline']) {
      await runCommand(page, cmd);
    }
    const art = out(page).locator('.line-art');
    expect(await art.count()).toBeGreaterThan(0);
    const styles = await art.evaluateAll((els) =>
      els.map((e) => ({
        ws: getComputedStyle(e).whiteSpace,
        // single row: scrollHeight must match one line box
        rows: Math.round(
          e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight || '1'),
        ),
      })),
    );
    for (const s of styles) {
      expect(s.ws).toBe('pre');
      expect(s.rows).toBeLessThanOrEqual(1);
    }
    expect(await noOverflow(page)).toBeLessThanOrEqual(0);
  });
});

test.describe('ascii command at 390px', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('all categories render without horizontal page overflow', async ({ page }) => {
    await openSite(page);
    for (const cmd of ['ascii list', 'ascii company', 'ascii software', 'ascii devops', 'ascii security']) {
      await runCommand(page, cmd);
      expect(await noOverflow(page), cmd).toBeLessThanOrEqual(0);
    }
    const ws = await out(page)
      .locator('.line-art')
      .evaluateAll((els) => els.map((e) => getComputedStyle(e).whiteSpace));
    expect(ws.length).toBeGreaterThan(0);
    expect(new Set(ws)).toEqual(new Set(['pre']));
  });

  test('art rows stay single-line', async ({ page }) => {
    await openSite(page);
    await runCommand(page, 'ascii company');
    await runCommand(page, 'ascii pipeline');
    const multi = await out(page)
      .locator('.line-art')
      .evaluateAll(
        (els) =>
          els.filter((e) => {
            const lh = parseFloat(getComputedStyle(e).lineHeight);
            return e.getBoundingClientRect().height > lh * 1.5;
          }).length,
      );
    expect(multi).toBe(0);
  });
});
