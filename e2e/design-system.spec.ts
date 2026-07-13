import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const priorityAccessibilityRoutes = [
  '/design-system/overview',
  '/design-system/components/actions/button',
  '/design-system/components/forms/input',
  '/design-system/components/forms/select',
  '/design-system/components/forms/date-range',
  '/design-system/components/forms/file-upload',
  '/design-system/components/forms/filter',
  '/design-system/components/data-display/table',
  '/design-system/components/forms/segmented-control',
  '/design-system/components/feedback/inline-banner',
  '/design-system/components/navigation/paginator',
  '/design-system/components/data-display/tree',
  '/design-system/components/overlays/dialog',
  '/design-system/components/overlays/confirm',
  '/design-system/components/overlays/tooltip'
] as const;

const visualRoutes = [
  ['overview', '/design-system/overview'],
  ['button', '/design-system/components/actions/button'],
  ['input', '/design-system/components/forms/input'],
  ['select', '/design-system/components/forms/select'],
  ['date-range', '/design-system/components/forms/date-range'],
  ['file-upload', '/design-system/components/forms/file-upload'],
  ['filter', '/design-system/components/forms/filter'],
  ['table', '/design-system/components/data-display/table'],
  ['segmented-control', '/design-system/components/forms/segmented-control'],
  ['paginator', '/design-system/components/navigation/paginator'],
  ['dialog', '/design-system/components/overlays/dialog']
] as const;

async function documentedRoutes(page: Page): Promise<string[]> {
  await page.goto('/design-system/overview');
  await waitForWorkbench(page);
  return page.locator('a[href^="/design-system/"]').evaluateAll(anchors =>
    [...new Set(anchors
      .map(anchor => new URL((anchor as HTMLAnchorElement).href).pathname)
      .filter((href): href is string => Boolean(href)))]
  );
}

async function waitForWorkbench(page: Page): Promise<void> {
  await expect(page.locator('.app-brand-name')).toContainText('VertexNG');
  await expect.poll(() => page.locator('.docs-nav a').count()).toBeGreaterThan(50);
  await expect(page.locator('.docs-content h1')).toBeVisible();
}

test('all documented routes satisfy the responsive documentation contract', async ({ page }) => {
  test.setTimeout(300_000);
  const routes = await documentedRoutes(page);
  expect(routes.length).toBeGreaterThan(50);

  for (const route of routes) {
    await page.goto(route);
    await waitForWorkbench(page);
    if (route !== '/design-system/overview') {
      await expect(page.locator('app-api-docs'), `${route} is missing API documentation`).toBeVisible();
      await expect(page.locator('app-api-docs tbody tr'), `${route} has no API rows`).not.toHaveCount(0);

      const previews = page.locator('app-example-preview');
      const previewCount = await previews.count();
      expect(previewCount, `${route} has no interactive examples`).toBeGreaterThan(0);

      const codeButtons = previews.locator('.example-preview-card__actions button[title="Code"]');
      expect(await codeButtons.count(), `${route} does not expose code for every example`).toBe(previewCount);
      await codeButtons.evaluateAll(buttons => buttons.forEach(button => (button as HTMLButtonElement).click()));

      const snippetIssues = await previews.evaluateAll(cards => cards.flatMap((card, index) => {
        const title = card.querySelector('h3')?.textContent?.trim() || `example ${index + 1}`;
        const sections = [...card.querySelectorAll('.example-preview-card__code section')];
        const html = sections.find(section => section.querySelector('h4')?.textContent?.trim() === 'HTML')?.querySelector('code')?.textContent?.trim() ?? '';
        const typescript = sections.find(section => section.querySelector('h4')?.textContent?.trim() === 'TypeScript')?.querySelector('code')?.textContent?.trim() ?? '';
        const issues: string[] = [];

        if (!html || !html.includes('<')) issues.push(`${title}: missing useful HTML`);
        if (!typescript || typescript.length < 20) issues.push(`${title}: missing useful TypeScript`);
        if (html.includes('...')) issues.push(`${title}: HTML contains a placeholder`);
        if (typescript.includes('export class ExampleComponent')) issues.push(`${title}: TypeScript uses a generic placeholder class`);

        return issues;
      }));
      expect(snippetIssues, `${route} contains incomplete example code`).toEqual([]);
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `${route} has horizontal page overflow`).toBeLessThanOrEqual(1);
  }
});

test('@a11y all routes pass axe in Midnight and priority routes pass every theme', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Desktop axe coverage avoids duplicating the same DOM audit.');
  const allRoutes = await documentedRoutes(page);
  const themeRoutes = [
    ['Midnight', allRoutes],
    ['Light', priorityAccessibilityRoutes],
    ['Graphite', priorityAccessibilityRoutes]
  ] as const;
  const failures: Array<{
    route: string;
    theme: string;
    violations: Array<{ id: string; impact: string | null; targets: string[] }>;
  }> = [];

  for (const [theme, routes] of themeRoutes) {
    for (const route of routes) {
      await page.goto(route);
      await waitForWorkbench(page);
      await page.getByRole('button', { name: `${theme} theme` }).click();
      const results = await new AxeBuilder({ page }).exclude('.docs-code-example').analyze();
      if (results.violations.length > 0) {
        failures.push({
          route,
          theme,
          violations: results.violations.map(violation => ({
            id: violation.id,
            impact: violation.impact,
            targets: violation.nodes.map(node => node.target.map(String).join(' > '))
          }))
        });
      }
    }
  }

  expect(failures).toEqual([]);
});

test('@visual priority component routes remain stable', async ({ page }, testInfo) => {
  test.setTimeout(300_000);

  for (const [name, route] of visualRoutes) {
    await page.goto(route);
    await waitForWorkbench(page);
    await expect(page).toHaveScreenshot(`${name}-${testInfo.project.name}.png`, {
      animations: 'disabled',
      caret: 'hide',
      fullPage: false
    });
  }
});
