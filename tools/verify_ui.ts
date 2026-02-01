import { chromium } from 'playwright';

async function capture() {
    console.log('Launching browser...');
    const browser = await chromium.launch();
    const page = await browser.newPage();

    try {
        console.log('Navigating to Login...');
        await page.goto('http://localhost:4000');
        await page.waitForTimeout(1000); // Wait for animations
        await page.screenshot({ path: 'verification_login.png', fullPage: true });
        console.log('Captured verification_login.png');

        // Attempt to access dashboard (might redirect to login if auth is enforced, but let's try)
        // If blocked, we might only get login page again, which is verified by previous step.
        // However, in mock mode (VITE_E2E_BYPASS_AUTH), we might be able to access it?
        // Let's check package.json or App.tsx. App.tsx checks currentUser.
        // We can try to set local storage or similar if needed, but for now let's just try to capture.

        console.log('Navigating to Dashboard...');
        await page.goto('http://localhost:4000/dashboard');
        await page.waitForTimeout(2000);
        await page.screenshot({ path: 'verification_dashboard.png', fullPage: true });
        console.log('Captured verification_dashboard.png');
    } catch (error) {
        console.error('Error during capture:', error);
    } finally {
        await browser.close();
    }
}

capture();
