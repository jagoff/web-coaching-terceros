import { test, expect } from '@playwright/test';

test('Revisar errores de consola en el frontend', async ({ page }) => {
  // Capturar errores de JavaScript y de consola durante todo el recorrido
  const errors: string[] = [];
  page.on('pageerror', error => {
    errors.push(error.message);
  });
  page.on('console', msg => {
    // Los recursos fallidos se validan por URL abajo (el mensaje de consola no la incluye)
    if (msg.type() === 'error' && !msg.text().startsWith('Failed to load resource')) {
      errors.push(msg.text());
    }
  });
  // Vercel Web Analytics solo existe desplegado en Vercel; fuera de ahí su script responde 403/404
  const isVercelAnalytics = (url: string) => /\/_vercel\/insights\/|va\.vercel-scripts\.com/.test(url);
  page.on('response', response => {
    if (response.status() >= 400 && !isVercelAnalytics(response.url())) {
      errors.push(`${response.status()} ${response.url()}`);
    }
  });

  // Página principal
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('.btn-hero-primary')).toBeVisible();

  // Página de servicios
  await page.goto('/servicios');
  await page.waitForLoadState('networkidle');
  await expect(page.locator('h1')).toBeVisible();

  expect(errors, errors.join('\n')).toEqual([]);
});
