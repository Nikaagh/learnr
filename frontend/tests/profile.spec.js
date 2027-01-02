import { test, expect } from '@playwright/test';

test('Alice’s updated bio survives a page reload', async ({ page }) => {

  // ARRANGE — Log in to Learnr
  const password = process.env.LEARNR_PASSWORD;

  if (!password) {
    throw new Error('Set LEARNR_PASSWORD before running this test.');
  }

  await page.goto('http://127.0.0.1:3000/login');

  await page.getByRole('textbox', {
    name: 'Email'
  }).fill('alice.learnr@example.com');

  await page.getByRole('textbox', {
    name: 'Password'
  }).fill(password);

  await page.locator('form').getByRole('button', {
    name: 'Login'
  }).click();

  await page.getByRole('link', {
    name: 'Profile'
  }).click();

  // Define reusable locators
  const edit = page.getByRole('button', {
    name: 'Edit Profile'
  });

  const input = page.getByPlaceholder(
    'Tell others about yourself...'
  );

  const bio = page.getByTestId('profile-bio');

  // Reusable function for saving a biography
  async function saveBio(text) {
    await input.fill(text);

    await page.getByRole('button', {
      name: 'Save Changes'
    }).click();

    await expect(bio).toHaveText(text || 'No bio added yet.');
  }

  // ACT — Update the biography
  await edit.click();

  const originalBio = await input.inputValue();

  const newBio =
    `I enjoy teaching Python and learning Calculus. Test ${Date.now()}`;

  await saveBio(newBio);

  try {
    // ASSERT — Verify the biography after refreshing
    await page.reload();

    await expect(bio).toHaveText(newBio);

  } finally {
    // CLEANUP — Restore the original biography
    await edit.click();
    await saveBio(originalBio);
  }
});