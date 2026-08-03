import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Page render smoke test", () => {
  test("page loads successfully with correct title and heading", async ({
    page,
  }) => {
    const response = await page.goto("/");
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle("Arthur Rio - Software Engineer");
    await expect(
      page.locator("h1").filter({ hasText: "Arthur Rio" }),
    ).toBeVisible();
  });
});

test.describe("Navigation links", () => {
  test("header contains nav links for About, Projects, Skills, Contact", async ({
    page,
  }) => {
    await page.goto("/");

    const nav = page.locator('nav[aria-label="Main navigation"]');
    await expect(nav).toBeVisible();

    // Desktop nav links (hidden on mobile, visible on md+)
    const desktopNav = nav.locator("ul.hidden.md\\:flex");
    await expect(desktopNav.locator('a[href="#about"]')).toHaveText("About");
    await expect(desktopNav.locator('a[href="#projects"]')).toHaveText(
      "Projects",
    );
    await expect(desktopNav.locator('a[href="#skills"]')).toHaveText("Skills");
    await expect(desktopNav.locator('a[href="#contact"]')).toHaveText(
      "Contact",
    );
  });

  test("each anchor link points to a section that exists on the page", async ({
    page,
  }) => {
    await page.goto("/");

    const anchors = ["about", "projects", "skills", "contact"];
    for (const id of anchors) {
      const section = page.locator(`#${id}`);
      await expect(section).toBeAttached();
    }
  });
});

test.describe("External link validity", () => {
  test("LinkedIn link is present with correct href", async ({ page }) => {
    await page.goto("/");
    const link = page.locator('a[href="https://www.linkedin.com/in/arthurio/"]');
    await expect(link).toBeAttached();
  });

  test("GitHub link is present with correct href", async ({ page }) => {
    await page.goto("/");
    const link = page.locator('a[href="https://github.com/arthurio"]');
    await expect(link).toBeAttached();
  });

  test("Email link is present with correct href", async ({ page }) => {
    await page.goto("/");
    const link = page.locator('a[href="mailto:arthur.rio44@gmail.com"]');
    await expect(link).toBeAttached();
  });

  test("fastapi-filter link is present with correct href", async ({
    page,
  }) => {
    await page.goto("/");
    const link = page.locator(
      'a[href="https://github.com/arthurio/fastapi-filter"]',
    );
    await expect(link).toBeAttached();
  });

  test("Stand With Ukraine link is present", async ({ page }) => {
    await page.goto("/");
    const link = page.locator(
      'a[href="https://vshymanskyy.github.io/StandWithUkraine/"]',
    );
    await expect(link).toBeAttached();
  });
});

test.describe("Responsive layout checks", () => {
  test("mobile viewport: page renders, hamburger menu exists", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 375, height: 812 },
    });
    const page = await context.newPage();
    await page.goto("/");

    // Page renders
    await expect(page.locator("body")).toBeVisible();

    // Hamburger menu button exists
    const hamburger = page.locator("#mobile-menu-toggle");
    await expect(hamburger).toBeVisible();

    await context.close();
  });

  test("tablet viewport: page renders", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 768, height: 1024 },
    });
    const page = await context.newPage();
    await page.goto("/");

    await expect(page.locator("body")).toBeVisible();
    await expect(
      page.locator("h1").filter({ hasText: "Arthur Rio" }),
    ).toBeVisible();

    await context.close();
  });

  test("desktop viewport: page renders, navigation is visible", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
    });
    const page = await context.newPage();
    await page.goto("/");

    await expect(page.locator("body")).toBeVisible();

    // Desktop nav should be visible
    const desktopNav = page.locator(
      'nav[aria-label="Main navigation"] ul.hidden.md\\:flex',
    );
    await expect(desktopNav).toBeVisible();

    await context.close();
  });
});

test.describe("Meta tag validation", () => {
  test("og:title meta tag is present", async ({ page }) => {
    await page.goto("/");
    const ogTitle = page.locator('meta[property="og:title"]');
    await expect(ogTitle).toHaveAttribute("content", /Arthur Rio/);
  });

  test("og:description meta tag is present", async ({ page }) => {
    await page.goto("/");
    const ogDesc = page.locator('meta[property="og:description"]');
    await expect(ogDesc).toHaveAttribute("content", /.+/);
  });

  test('og:type meta tag is present with value "website"', async ({
    page,
  }) => {
    await page.goto("/");
    const ogType = page.locator('meta[property="og:type"]');
    await expect(ogType).toHaveAttribute("content", "website");
  });

  test("twitter:card meta tag is present", async ({ page }) => {
    await page.goto("/");
    const twitterCard = page.locator('meta[name="twitter:card"]');
    await expect(twitterCard).toHaveAttribute("content", /.+/);
  });

  test("JSON-LD structured data script is present", async ({ page }) => {
    await page.goto("/");
    const jsonLd = page.locator('script[type="application/ld+json"]');
    await expect(jsonLd).toBeAttached();

    const content = await jsonLd.textContent();
    expect(content).toBeTruthy();
    const data = JSON.parse(content!);
    expect(data["@type"]).toBe("Person");
    expect(data.name).toBe("Arthur Rio");
  });
});

test.describe("Dark mode toggle", () => {
  test("theme toggle button exists", async ({ page }) => {
    await page.goto("/");
    const toggle = page.locator(".theme-toggle").first();
    await expect(toggle).toBeAttached();
  });

  test('clicking toggle adds/removes "dark" class on html element', async ({
    page,
  }) => {
    await page.goto("/");

    const html = page.locator("html");
    const toggle = page.locator(".theme-toggle").first();

    // Get initial state
    const initiallyDark = await html.evaluate((el) =>
      el.classList.contains("dark"),
    );

    // Click toggle
    await toggle.click();

    // Class should have toggled
    if (initiallyDark) {
      await expect(html).not.toHaveClass(/dark/);
    } else {
      await expect(html).toHaveClass(/dark/);
    }

    // Click again to toggle back
    await toggle.click();

    if (initiallyDark) {
      await expect(html).toHaveClass(/dark/);
    } else {
      await expect(html).not.toHaveClass(/dark/);
    }
  });
});

test.describe("Screenshot comparison", () => {
  test("mobile viewport screenshot", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 375, height: 812 },
    });
    const page = await context.newPage();
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await expect(page).toHaveScreenshot("mobile.png", { fullPage: true });
    await context.close();
  });

  test("tablet viewport screenshot", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 768, height: 1024 },
    });
    const page = await context.newPage();
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await expect(page).toHaveScreenshot("tablet.png", { fullPage: true });
    await context.close();
  });

  test("desktop viewport screenshot", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
    });
    const page = await context.newPage();
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await expect(page).toHaveScreenshot("desktop.png", { fullPage: true });
    await context.close();
  });
});

test.describe("Accessibility", () => {
  test("page should have no accessibility violations", async ({ page }) => {
    await page.goto("/");

    // Wait for page to be fully loaded
    await page.waitForLoadState("networkidle");

    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();

    expect(accessibilityScanResults.violations).toEqual([]);
  });
});
