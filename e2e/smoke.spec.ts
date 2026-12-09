import { expect, test } from "@playwright/test";

test("변환기 화면이 열리고 빈 상태가 보인다", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "웹 페이지를 Markdown으로"
  );
  await expect(page.getByLabel("페이지 URL")).toBeVisible();
  await expect(page.getByText("변환한 본문이 여기에 나옵니다")).toBeVisible();
});
