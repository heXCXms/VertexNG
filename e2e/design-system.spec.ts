import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('all documented routes render without horizontal page overflow', async ({ page }) => {
  await page.goto('/design-system/overview');
  const routes = await page.locator('a[href^="/design-system/"]').evaluateAll(anchors =>
    [...new Set(anchors.map(anchor => (anchor as HTMLAnchorElement).getAttribute('href')).filter((href): href is string => Boolean(href)))]
  );
  expect(routes.length).toBeGreaterThan(30);

  for (const route of routes) {
    await page.goto(route);
    await expect(page.locator('.docs-content h1')).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `${route} has horizontal page overflow`).toBeLessThanOrEqual(1);
  }
});

test('@a11y representative routes pass axe in every theme', async ({ page }) => {
  const routes = [
    '/design-system/overview',
    '/design-system/components/forms/input',
    '/design-system/components/forms/file-upload',
    '/design-system/components/data-display/table',
    '/design-system/components/overlays/dialog'
  ];
  for (const theme of ['Light', 'Graphite', 'Midnight']) {
    for (const route of routes) {
      await page.goto(route);
      await page.getByRole('button', { name: `${theme} theme` }).click();
      const results = await new AxeBuilder({ page }).exclude('.docs-code-example').analyze();
      expect(results.violations, `${theme}: ${route}`).toEqual([]);
    }
  }
});

test('component shell remains stable at desktop and mobile sizes', async ({ page }, testInfo) => {
  await page.goto('/design-system/components/forms/input');
  await expect(page.locator('.docs-content')).toBeVisible();
  await expect(page).toHaveScreenshot(`input-${testInfo.project.name}.png`, { fullPage: true, animations: 'disabled' });
});
