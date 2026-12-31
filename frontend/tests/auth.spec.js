import { test, expect } from '@playwright/test';

test('Display an error when the password is incorrect', async ({ page }) => {

  // ARRANGE — Open Learnr
  await page.goto('http://127.0.0.1:3000/');

  await page.getByRole('link', {
    name: 'Get Started'
  }).click();

  // ACT — Attempt login
  await page.getByRole('textbox', {
    name: 'Email'
  }).fill('alice.learnr@example.com');

  await page.getByRole('textbox', {
    name: 'Password'
  }).fill('WrongPassword123!');

  await page.locator('form').getByRole('button', {
    name: 'Login'
  }).click();

  // ASSERT — Verify the error message
  await expect(
    page.getByText('Invalid credentials', { exact: true })
  ).toBeVisible();

});