import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    testDir: './e2e',
    fullyParallel: false,
    workers: 1,
    reporter: 'line',
    use: {
        baseURL: 'http://127.0.0.1:4178',
        trace: 'on-first-retry',
        screenshot: 'only-on-failure',
        navigationTimeout: 60000,
    },
    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
    ],
    webServer: {
        command: 'npm run dev -- --host 127.0.0.1 --port 4178',
        url: 'http://127.0.0.1:4178',
        env: {
            ...process.env,
            VITE_FIREBASE_API_KEY: process.env.VITE_FIREBASE_API_KEY || 'e2e-api-key',
            VITE_FIREBASE_AUTH_DOMAIN: process.env.VITE_FIREBASE_AUTH_DOMAIN || 'e2e.local',
            VITE_FIREBASE_DATABASE_URL: process.env.VITE_FIREBASE_DATABASE_URL || 'https://e2e.local',
            VITE_FIREBASE_PROJECT_ID: process.env.VITE_FIREBASE_PROJECT_ID || 'e2e-project',
            VITE_FIREBASE_STORAGE_BUCKET: process.env.VITE_FIREBASE_STORAGE_BUCKET || 'e2e.local',
            VITE_FIREBASE_MESSAGING_SENDER_ID: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '000000000000',
            VITE_FIREBASE_APP_ID: process.env.VITE_FIREBASE_APP_ID || '1:000000000000:web:e2e',
            VITE_FIREBASE_MEASUREMENT_ID: process.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-0000000000',
            VITE_GOOGLE_CHAT_WEBHOOK_URL:
                'https://chat.googleapis.com/v1/spaces/AAA/messages?key=example&token=example',
            VITE_E2E_BYPASS_AUTH: 'true',
            VITE_E2E_ROLE: 'SUPER_ADMIN',
            VITE_E2E_MOCK_DATA: 'true',
        },
        reuseExistingServer: false,
        timeout: 120 * 1000,
    },
});
