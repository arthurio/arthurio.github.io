// Usage: node drive.mjs <baseUrl> <json-array-of-commands>  (a command may be {"type":"tab","text":"asc"})
// Drives the real built site in Chromium and prints JSON {outputs:[...], completion:...}
import { createRequire } from 'node:module';
const require = createRequire(process.cwd() + '/package.json');
const { chromium } = require('@playwright/test');
const [base, cmdsJson] = process.argv.slice(2);
const cmds = JSON.parse(cmdsJson);
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(base);
await page.keyboard.press('Space');
await page.waitForSelector('#boot', { state: 'hidden' });
const input = page.locator('#terminal-input');
const results = [];
for (const c of cmds) {
  if (typeof c === 'string') {
    await page.locator('#terminal-output .line').first().waitFor({ state: 'attached' }).catch(() => {});
    const before = await page.locator('#terminal-output .line').count();
    await input.fill(c);
    await input.press('Enter');
    await page.waitForTimeout(300);
    const lines = await page.locator('#terminal-output .line').evaluateAll((els) => els.map((e) => ({ kind: e.className, text: e.textContent })));
    results.push({ command: c, lines: lines.slice(before) , all: lines});
  } else {
    await input.fill(c.text);
    await input.press('Tab');
    await page.waitForTimeout(200);
    results.push({ command: 'tab:' + c.text, value: await input.inputValue(),
      output: await page.locator('#terminal-output').innerText() });
  }
}
console.log(JSON.stringify(results));
await browser.close();
