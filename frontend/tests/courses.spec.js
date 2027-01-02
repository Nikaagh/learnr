import { test, expect } from '@playwright/test';

test('Alice teaches Python and learns Calculus after a reload', async ({ page }) => {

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

  const profileLink = page.getByRole('link', {
    name: 'Profile',
    exact: true
  });

  await expect(profileLink).toBeVisible();

  // Wait for the available courses to load
  const catalogResponse = page.waitForResponse(response =>
    response.request().method() === 'GET' &&
    /course/i.test(new URL(response.url()).pathname) &&
    ['xhr', 'fetch'].includes(response.request().resourceType())
  );

  await profileLink.click();

  const response = await catalogResponse;

  expect(response.ok()).toBeTruthy();

  const catalog = await response.json();

  expect(Array.isArray(catalog)).toBeTruthy();

  // Define reusable locators
  const teaching = page.getByTestId('teaching-courses');
  const learning = page.getByTestId('learning-courses');

  const edit = page.getByRole('button', {
    name: 'Edit Profile'
  });

  await edit.click();

  await expect(teaching).toBeVisible();
  await expect(learning).toBeVisible();

  // Reusable function to create and select courses
  async function chooseCourse(section, code, name) {

    // Create the course only if it does not exist
    if (!catalog.some(course => course.code === code)) {

      await teaching.getByRole('button', {
        name: '+ Create New Course'
      }).click();

      await page.getByPlaceholder('CS101').fill(code);

      await page.getByPlaceholder(
        'Introduction to Computer Science'
      ).fill(name);

      await page.getByRole('button', {
        name: 'Create Course',
        exact: true
      }).click();

      await expect(page.getByRole('heading', {
        name: 'Create New Course'
      })).toBeHidden();
    }

    // Select the course in the correct section
    const selected = section.getByText(code, {
      exact: true
    });

    if (!await selected.isVisible()) {
      await section.getByRole('button', {
        name: `+ ${code}`,
        exact: true
      }).click();
    }

    await expect(selected).toBeVisible();
  }

  // ACT — Assign courses to Alice
  await chooseCourse(
    teaching,
    'COMP 101',
    'Introduction to Python'
  );

  await chooseCourse(
    learning,
    'MATH 101',
    'Calculus I'
  );

  await page.getByRole('button', {
    name: 'Save Changes'
  }).click();

  await expect(edit).toBeVisible();

  // ASSERT — Verify persistence after refreshing
  await page.reload();

  await expect(edit).toBeVisible();

  await expect(
    teaching.getByText('COMP 101', { exact: true })
  ).toBeVisible();

  await expect(
    learning.getByText('MATH 101', { exact: true })
  ).toBeVisible();

});