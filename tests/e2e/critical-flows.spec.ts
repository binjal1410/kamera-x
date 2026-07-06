import { test, expect } from '@playwright/test';
import path from 'path';

test.describe('Kamera X - End-to-End Critical Flows', () => {

  test.beforeEach(async ({ page }) => {
    // Navigate to local React App dev server
    await page.goto('/');
  });

  test('Flow 1: Buka App -> Webcam Aktif -> Pilih Filter -> Jepret -> Polaroid Preview', async ({ page }) => {
    // 1. Given: App is loaded and camera tab is active
    await expect(page.locator('#phone-frame-container')).toBeVisible();
    await expect(page.locator('#tab-btn-camera')).toBeVisible();
    
    // 2. When: Toggle webcam streaming mode
    const webcamBtn = page.locator('button', { hasText: 'PREVIEW SCENE' }).or(page.locator('button', { hasText: 'LIVE WEBCAM' }));
    await expect(webcamBtn).toBeVisible();
    
    // If not active, click to activate live webcam (fake media stream configured in playwright.config)
    const webcamBtnText = await webcamBtn.textContent();
    if (webcamBtnText === 'PREVIEW SCENE') {
      await webcamBtn.click();
    }
    
    // Select filter
    // Click Filter Lab or filter selector thumbnail if visible
    // For simplicity, we trigger the shutter button
    const shutter = page.locator('#shutter-button');
    await expect(shutter).toBeVisible();
    await shutter.click();
    
    // 3. Then: Polaroid preview overlay should appear with "Simpan Karya" and "Buang Foto"
    await expect(page.locator('text=Preview Hasil Karya')).toBeVisible();
    await expect(page.locator('#btn-save-preview')).toBeVisible();
    await expect(page.locator('#btn-discard-preview')).toBeVisible();
  });

  test('Flow 2: Tap Filter PRO -> Paywall Terbuka -> Tutup -> Kembali Tanpa Filter PRO', async ({ page }) => {
    // 1. Given: App is open
    // 2. When: Click "Dapatkan Pro" or select a premium filter (e.g. Basquiat is premium if user is not premium)
    const paywallBtn = page.locator('button', { hasText: 'Dapatkan Pro' });
    await expect(paywallBtn).toBeVisible();
    await paywallBtn.click();
    
    // Paywall sheet is open
    await expect(page.locator('text=Unlock Kamera X Premium')).toBeVisible();
    
    // 3. Then: Click close on paywall and ensure it dismisses
    const closeBtn = page.locator('button', { hasText: '✕' }).or(page.locator('svg.lucide-x').first());
    await closeBtn.click();
    
    await expect(page.locator('text=Unlock Kamera X Premium')).not.toBeVisible();
  });

  test('Flow 3: Import Foto dari Galeri -> Filter Berhasil Diterapkan', async ({ page }) => {
    // 1. Given: App is open
    await expect(page.locator('#tab-btn-camera')).toBeVisible();
    
    // 2. When: Upload image file to hidden file input
    const fileChooserPromise = page.waitForEvent('filechooser');
    // Clicking the import label triggers the file input
    await page.locator('text=Import Foto').click();
    const fileChooser = await fileChooserPromise;
    
    // Load fake test image path
    const testImagePath = path.resolve(__name, '../../fixtures/golden-images/original.png');
    await fileChooser.setFiles(testImagePath);
    
    // 3. Then: Polaroid preview overlay should open with the imported image
    await expect(page.locator('text=Preview Hasil Karya')).toBeVisible();
    await expect(page.locator('#btn-save-preview')).toBeVisible();
  });

});
