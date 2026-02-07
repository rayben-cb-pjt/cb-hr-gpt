import { expect, test, type Locator, type Page } from '@playwright/test';

const clickVisibleButton = async (root: Page | Locator, text: string) => {
    const candidates = root.locator(`button:has-text("${text}")`);
    const count = await candidates.count();
    for (let i = 0; i < count; i += 1) {
        const candidate = candidates.nth(i);
        if (await candidate.isVisible()) {
            await candidate.click();
            return;
        }
    }
    throw new Error(`Visible button not found: ${text}`);
};

const navigateToEvaluationManagement = async (page: Page) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.getByRole('link', { name: '평가 관리' }).click();
    await expect(page.getByRole('heading', { name: /평가 관리|나의 평가/ }).first()).toBeVisible();
};

const createCampaign = async (page: Page, campaignName: string) => {
    await clickVisibleButton(page, '새 평가 생성');
    const campaignModal = page.getByRole('dialog').filter({ hasText: '새 평가 생성' }).first();
    await expect(campaignModal.getByRole('heading', { name: '새 평가 생성' })).toBeVisible();

    await campaignModal.locator('h4').first().click();
    await campaignModal.getByRole('button', { name: '다음' }).click();

    await campaignModal.locator('#evalName').fill(campaignName);
    await campaignModal.getByRole('button', { name: /고급 설정/ }).click();
    await campaignModal.getByRole('combobox', { name: '리포팅 분류 선택' }).click();
    await page.getByRole('option', { name: '성과' }).click();
    await campaignModal.getByRole('button', { name: '즉시 시작' }).click();

    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 7);
    await campaignModal.getByRole('textbox', { name: '평가 종료일' }).fill(endDate.toISOString().slice(0, 10));
    await campaignModal.getByRole('button', { name: '다음' }).click();

    await campaignModal.locator('input[type="checkbox"]').first().check({ force: true });
    await campaignModal.getByRole('button', { name: '다음' }).click();
    await campaignModal.getByRole('button', { name: '다음' }).click();
    await campaignModal.getByRole('button', { name: '평가 생성 완료' }).click();
    await expect(campaignModal).toBeHidden();
};

test.describe('Evaluation UX Improvements', () => {
    test('P0-2: Next 비활성 사유를 즉시 노출한다', async ({ page }) => {
        await navigateToEvaluationManagement(page);
        await clickVisibleButton(page, '새 평가 생성');

        const campaignModal = page.getByRole('dialog').filter({ hasText: '새 평가 생성' }).first();
        await expect(campaignModal.getByRole('heading', { name: '새 평가 생성' })).toBeVisible();
        await expect(campaignModal.getByRole('button', { name: '다음' })).toBeDisabled();
        await expect(campaignModal.locator('#next-button-reason')).toContainText('사용할 템플릿을 선택해주세요.');
    });

    test('P0-3/P0-4: 검토 단계에 준비 체크리스트와 배정 미리보기를 표시한다', async ({ page }) => {
        await navigateToEvaluationManagement(page);
        await clickVisibleButton(page, '새 평가 생성');
        const campaignModal = page.getByRole('dialog').filter({ hasText: '새 평가 생성' }).first();

        await campaignModal.locator('h4').first().click();
        await campaignModal.getByRole('button', { name: '다음' }).click();
        await campaignModal.locator('#evalName').fill(`UX-Review-${Date.now()}`);
        await campaignModal.getByRole('button', { name: /고급 설정/ }).click();
        await campaignModal.getByRole('combobox', { name: '리포팅 분류 선택' }).click();
        await page.getByRole('option', { name: '성과' }).click();
        await campaignModal.getByRole('button', { name: '즉시 시작' }).click();
        await campaignModal.getByRole('textbox', { name: '평가 종료일' }).fill('2026-12-31');
        await campaignModal.getByRole('button', { name: '다음' }).click();

        await campaignModal.locator('input[type="checkbox"]').first().check({ force: true });
        await campaignModal.getByRole('button', { name: '다음' }).click();
        await campaignModal.getByRole('button', { name: '다음' }).click();

        await expect(campaignModal.getByText('평가 생성 준비 확인')).toBeVisible();
        await expect(campaignModal.getByText('평가 템플릿')).toBeVisible();
        await expect(campaignModal.getByText('평가자 배정 미리보기')).toBeVisible();
    });

    test('P0-1: 생성 직후 하이라이트 및 바로 평가 시작 CTA를 표시한다', async ({ page }) => {
        await navigateToEvaluationManagement(page);
        const campaignName = `UX-Highlight-${Date.now()}`;
        await createCampaign(page, campaignName);

        await expect(page.getByText('새 평가 캠페인이 생성되었습니다.')).toBeVisible();
        await expect(page.getByRole('button', { name: '바로 평가 시작' })).toBeVisible();
    });

    test('P1-2/P1-4: 실행 화면에서 예상 소요를 표시하고 최종 검토 단계를 거친다', async ({ page }) => {
        await navigateToEvaluationManagement(page);
        await createCampaign(page, `UX-Execution-${Date.now()}`);

        await clickVisibleButton(page, '바로 평가 시작');
        await expect(page.getByText('예상 소요')).toBeVisible();
        await expect(page.getByRole('button', { name: '최종 검토' })).toBeVisible();

        await page.getByRole('button', { name: '최종 검토' }).click();
        await expect(page.getByText('제출 전 최종 검토')).toBeVisible();
        await expect(page.getByRole('button', { name: '최종 제출' })).toBeVisible();
    });
});
