import { test, expect } from '@playwright/test';

test('показ с клавиатуры, кнопки и прямые ссылки', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', err => errors.push(err.message));
  await page.goto('./');
  await expect(page.locator('#count')).toHaveText('1 / 10');
  await expect(page.locator('#prev')).toBeDisabled();
  await expect(page.locator('section.cover')).toHaveCSS('display', 'grid');
  await page.locator('#next').click();
  await expect(page.locator('section.present h2')).toHaveText('Что мы усваиваем?');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#count')).toHaveText('3 / 10');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('section.ink.present')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.present #network svg text')).toHaveCount(6);
  await page.reload();
  await expect(page.locator('#count')).toHaveText('5 / 10');
  await page.keyboard.press('End');
  await expect(page.locator('#next')).toBeDisabled();
  await page.keyboard.press('Home');
  await expect(page.locator('#prev')).toBeDisabled();
  expect(errors).toEqual([]);
});

test('ползунок синхронизирует формулу и диаграмму', async ({ page }) => {
  await page.goto('./#/8');
  const slider = page.getByRole('slider');
  await expect(page.locator('#chart svg')).toBeVisible();
  await expect(page.locator('#chart')).toHaveAttribute('data-percent', '70%');
  await slider.focus();
  await page.keyboard.press('End');
  await expect(page.locator('#value')).toHaveText('10 из 10');
  await expect(page.locator('#formula .katex-mathml annotation')).toContainText('100');
  await page.keyboard.press('Home');
  await expect(page.locator('#chart')).toHaveAttribute('data-percent', '0%');
  await expect(page.locator('#count')).toHaveText('9 / 10');
});

test('звук, полноэкранный режим и навигация на узком экране', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await expect(page.locator('#count')).toHaveText('1 / 10');
  const sound = page.locator('#sound');
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await sound.click();
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#full').click();
  await expect(page.locator('#full')).toHaveText('Свернуть');
  await page.locator('#full').click();
  await page.locator('#next').click();
  await expect(page.locator('#count')).toHaveText('2 / 10');
  await sound.click();
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
});

for (const width of [1280, 390]) {
  test('текст слайдов помещается в кадр шириной ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./');
    await expect(page.locator('#count')).toHaveText('1 / 10');
    for (let i = 0; i < 10; i++) {
      await expect(page.locator('#count')).toHaveText((i + 1) + ' / 10');
      const clipped = await page.locator('section.present').evaluate(slide => {
        const frame = slide.getBoundingClientRect();
        return [...slide.querySelectorAll('p, h1, h2, h3, blockquote, figcaption, a')].filter(el => {
          const rect = el.getBoundingClientRect();
          return rect.bottom > frame.bottom + 1 || rect.right > frame.right + 1;
        }).map(el => el.textContent);
      });
      expect(clipped).toEqual([]);
      if (i < 9) await page.locator('#next').click();
    }
  });
}
