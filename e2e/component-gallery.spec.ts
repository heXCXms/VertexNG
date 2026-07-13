import { expect, test } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const galleryDirectory = join(process.cwd(), 'docs', 'media', 'components');

test('capture the component documentation gallery', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'The gallery uses one consistent desktop frame.');
  test.setTimeout(300_000);

  await mkdir(galleryDirectory, { recursive: true });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/design-system/overview');
  await expect.poll(() => page.locator('.docs-nav a').count()).toBeGreaterThan(50);

  const routes = await page.locator('.docs-nav a[href^="/design-system/"]').evaluateAll(anchors =>
    [...new Set(anchors.map(anchor => new URL((anchor as HTMLAnchorElement).href).pathname))]
  );
  const gallery: string[] = [
    '# VertexNG Component Gallery',
    '',
    'Generated from the live documentation workbench. Each page includes interactive examples, copy-ready HTML and TypeScript, and a complete API table.',
    ''
  ];

  for (const route of routes) {
    await page.goto(route);
    await expect(page.locator('.docs-content h1')).toBeVisible();
    await page.addStyleTag({ content: `
      *, *::before, *::after { animation: none !important; transition: none !important; }
      .docs-sidebar, .docs-toc { display: none !important; }
      .docs-shell { grid-template-columns: minmax(0, 1fr) !important; }
      .docs-route { width: 100% !important; }
      app-docs-page { display: block !important; }
    ` });

    const title = (await page.locator('.docs-content h1').innerText()).trim();
    const slug = route === '/design-system/overview'
      ? 'overview'
      : route.replace('/design-system/components/', '').replaceAll('/', '-');
    const filename = `${slug}.jpg`;

    await page.screenshot({
      path: join(galleryDirectory, filename),
      type: 'jpeg',
      quality: 82,
      fullPage: false
    });

    gallery.push(`## ${title}`, '', `![${title} documentation](media/components/${filename})`, '');
  }

  await writeFile(join(process.cwd(), 'docs', 'COMPONENT_GALLERY.md'), `${gallery.join('\n')}\n`, 'utf8');
});
