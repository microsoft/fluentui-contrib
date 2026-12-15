import * as React from 'react';
import { test, expect } from '@playwright/experimental-ct-react';
import {
  KeytipsBasicExample,
  KeytipsTabsExample,
  KeytipsOverflowMenuExample,
  KeytipsDynamicExample,
  KeytipsDisabledTargetExample,
  KeytipsDisabledMenuTargetExample,
  KeytipsManualDispatchedEvents,
  KeytipsModifierExample,
} from './KeytipsExamples.component-browser-spec';

test.use({ viewport: { width: 500, height: 500 } });

test.describe('plain modifier activation', () => {
  test('owns the first keydown and keyup, but not a consecutive second gesture', async ({
    mount,
    page,
  }) => {
    await mount(<KeytipsModifierExample />);
    await page.evaluate(() => {
      const events: { type: string; prevented: boolean }[] = [];
      for (const type of ['keydown', 'keyup']) {
        globalThis.addEventListener(
          type,
          (event) => {
            globalThis.setTimeout(() => {
              events.push({ type, prevented: event.defaultPrevented });
              globalThis.document.body.dataset.keyEvents =
                JSON.stringify(events);
            }, 0);
          },
          true
        );
      }
    });

    await page.keyboard.down('Alt');
    await expect(page.getByRole('tooltip')).toBeVisible();
    await page.keyboard.up('Alt');
    await page.keyboard.press('Alt');
    await expect(page.getByRole('tooltip')).toBeHidden();
    await expect(page.locator('body')).toHaveAttribute(
      'data-key-events',
      JSON.stringify([
        { type: 'keydown', prevented: true },
        { type: 'keyup', prevented: true },
        { type: 'keydown', prevented: false },
        { type: 'keyup', prevented: false },
      ])
    );
  });

  test('keeps repeated Alt active and executes sequential input exactly once', async ({
    mount,
    page,
  }) => {
    await mount(<KeytipsModifierExample />);
    await page.keyboard.down('Alt');
    await page.keyboard.down('Alt');
    await expect(page.getByRole('tooltip')).toBeVisible();
    await page.keyboard.up('Alt');
    await page.keyboard.press('a');
    await expect(page.getByLabel('Execution count')).toHaveText('1');
    await expect(page.getByRole('tooltip')).toBeHidden();
  });

  test('does not execute input while the activation modifier is held', async ({
    mount,
    page,
  }) => {
    await mount(<KeytipsModifierExample />);
    await page.getByRole('button', { name: 'Action' }).focus();
    await page.keyboard.down('Alt');
    await expect(page.getByRole('tooltip')).toBeVisible();
    await page.keyboard.press('a');
    await page.keyboard.up('Alt');
    await expect(page.getByRole('tooltip')).toBeHidden();
    await expect(page.getByLabel('Execution count')).toHaveText('0');
  });

  for (const appShortcut of ['preventDefault', 'stopPropagation'] as const) {
    test(`gives an application ${appShortcut} handler priority`, async ({
      mount,
      page,
    }) => {
      await mount(<KeytipsModifierExample appShortcut={appShortcut} />);
      await page.getByRole('button', { name: 'Action' }).focus();
      await page.keyboard.press('Alt');
      await expect(page.getByRole('tooltip')).toBeVisible();
      await page.keyboard.press('a');
      await expect(page.getByRole('tooltip')).toBeHidden();
      await expect(page.getByLabel('Execution count')).toHaveText('0');
      await expect(page.getByLabel('Application shortcut count')).toHaveText(
        '1'
      );
    });
  }

  test('lets a window shortcut registered after entry handle the key instead', async ({
    mount,
    page,
  }) => {
    await mount(<KeytipsModifierExample />);
    await page.getByRole('button', { name: 'Action' }).focus();
    await page.keyboard.press('Alt');
    await expect(page.getByRole('tooltip')).toBeVisible();
    await page.evaluate(() => {
      globalThis.addEventListener(
        'keydown',
        (event) => {
          if (event.key === 'a' && !event.defaultPrevented) {
            event.preventDefault();
            globalThis.document.body.dataset.shortcut = event.key;
          }
        },
        { once: true }
      );
    });
    await page.keyboard.press('a');
    await expect(page.locator('body')).toHaveAttribute('data-shortcut', 'a');
    await expect(page.getByLabel('Execution count')).toHaveText('0');
    await expect(page.getByRole('tooltip')).toBeHidden();
  });

  for (const alias of ['.', 'Meta']) {
    test(`retains the Alt+${alias} entry alias`, async ({ mount, page }) => {
      await mount(
        <KeytipsModifierExample startSequence={['alt+.', 'alt+meta']} />
      );
      await page.keyboard.press(`Alt+${alias}`);
      await expect(page.getByRole('tooltip')).toBeVisible();
      await page.keyboard.press('a');
      await expect(page.getByLabel('Execution count')).toHaveText('1');
    });
  }
});

test.describe('enter and exit from keytip mode interactions', () => {
  test('should enter and exit keytip mode', async ({ mount, page }) => {
    const component = await mount(
      <KeytipsBasicExample startSequence="alt+meta" />
    );
    const tooltip = page.getByRole('tooltip');
    await expect(tooltip).toBeHidden();
    await component.press('Alt+Meta');
    await expect(tooltip).toBeVisible();
    await component.press('Alt+Escape');
    await expect(tooltip).toBeHidden();
  });

  test('should enter and exit keytips mode by manually dispatching events', async ({
    mount,
    page,
  }) => {
    await mount(<KeytipsManualDispatchedEvents startSequence="alt+meta" />);

    const tooltip = page.getByRole('tooltip');
    await expect(tooltip).toBeHidden();

    const enterButton = page.getByRole('button', { name: 'Enter keytip mode' });
    const exitButton = page.getByRole('button', { name: 'Exit keytip mode' });
    await enterButton.click();

    await expect(tooltip).toBeVisible();

    await exitButton.click();
    await expect(tooltip).toBeHidden();
  });

  test('should not show keytip for disabled target', async ({
    mount,
    page,
  }) => {
    const component = await mount(
      <KeytipsDisabledTargetExample startSequence="alt+meta" />
    );
    const tooltip = page.getByRole('tooltip');
    await expect(tooltip).toBeHidden();
    await component.press('Alt+Meta');

    await expect(page.getByRole('tooltip', { name: 'B' })).toBeVisible();
    await expect(page.getByRole('tooltip', { name: 'A' })).toBeHidden();
  });

  test('should not show keytip for disabled target in menu', async ({
    mount,
    page,
  }) => {
    const component = await mount(
      <KeytipsDisabledMenuTargetExample startSequence="alt+meta" />
    );
    const tooltip = page.getByRole('tooltip');
    await expect(tooltip).toBeHidden();
    await component.press('Alt+Meta');

    await expect(page.getByRole('tooltip', { name: 'A' })).toBeVisible();

    await component.press('a');

    await expect(page.getByRole('tooltip', { name: 'C' })).toBeVisible();
    await expect(page.getByRole('tooltip', { name: 'B' })).toBeHidden();
  });

  test('should enter and exit with custom start and exit sequences', async ({
    mount,
    page,
  }) => {
    const component = await mount(
      <KeytipsBasicExample
        startSequence="shift+control+m"
        exitSequence="alt+enter"
      />
    );
    const tooltip = page.getByRole('tooltip');
    await expect(tooltip).toBeHidden();
    await component.press('Shift+Control+M');
    await expect(tooltip).toBeVisible();
    await component.press('Alt+Enter');
    await expect(tooltip).toBeHidden();
  });

  // TODO: Space seems not to be working in playwright testing
  const keyCases = ['Tab', 'Enter', 'Alt+Escape'];

  keyCases.forEach((key) => {
    test(`hides tooltip on ${key} key press`, async ({ mount, page }) => {
      const component = await mount(
        <KeytipsBasicExample startSequence="alt+meta" />
      );
      const tooltip = page.getByRole('tooltip');
      await expect(tooltip).toBeHidden();
      await component.press('Alt+Meta');
      await expect(tooltip).toBeVisible();
      await component.press(key);
      await expect(tooltip).toBeHidden();
    });
  });
});

test.describe('test keytip navigation', () => {
  test('should work with tabs', async ({ mount, page }) => {
    const component = await mount(
      <KeytipsTabsExample startSequence="alt+meta" />
    );
    // should show first level of keytips
    await component.press('Alt+Meta');

    await expect(page.getByRole('tooltip')).toHaveCount(2);
    await expect(page.getByRole('tooltip', { name: 'A' })).toBeVisible();
    await expect(page.getByRole('tooltip', { name: 'B' })).toBeVisible();

    await component.press('a');

    await expect(page.getByRole('tooltip', { name: '1' })).toBeVisible();
    await expect(page.getByRole('tooltip', { name: '2' })).toBeVisible();
    await expect(page.getByRole('tooltip', { name: '3' })).toBeVisible();

    // go back to tabs selection
    await component.press('Escape');
    // select second tab
    await component.press('b');
    await expect(page.getByRole('tooltip')).toHaveCount(1);
    await expect(page.getByRole('tooltip', { name: 'B1' })).toBeVisible();
  });

  test('should work with overflow menu, if the overflow menu is available', async ({
    mount,
    page,
  }) => {
    page.setViewportSize({ width: 400, height: 500 });

    const component = await mount(
      <KeytipsOverflowMenuExample startSequence="alt+meta" />
    );
    await component.press('Alt+Meta');

    await expect(page.getByRole('tooltip', { name: 'R' })).toBeVisible();
    // should open nested menus and show next keytip
    await component.press('r');
    await expect(page.getByRole('menuitem', { name: 'Item 4' })).toBeVisible();

    await component.press('y');
    await expect(page.getByRole('menuitem', { name: '6' })).toBeVisible();
  });

  test('should be hidden with overflow menu, if the overflow menu is not available', async ({
    mount,
    page,
  }) => {
    page.setViewportSize({ width: 1200, height: 500 });
    const component = await mount(
      <KeytipsOverflowMenuExample startSequence="alt+meta" />
    );
    await component.press('Alt+Meta');
    await expect(page.getByRole('tooltip', { name: 'R' })).toBeHidden();
  });

  test('should have shortcut keytip', async ({ mount, page }) => {
    page.setViewportSize({ width: 400, height: 500 });

    const component = await mount(
      <KeytipsOverflowMenuExample startSequence="alt+meta" />
    );

    await component.press('Alt+Meta');

    await expect(page.getByRole('tooltip', { name: 'R' })).toBeVisible();
    await component.press('y');
    await expect(page.getByRole('menuitem', { name: '6' })).toBeVisible();
  });
});

test.describe('keytip and dynamic content update', () => {
  test('should change keytip sequence and child button content', async ({
    mount,
    page,
  }) => {
    const component = await mount(
      <KeytipsDynamicExample startSequence="alt+meta" />
    );
    await component.press('Alt+Meta');

    await expect(
      page.getByRole('button', { name: 'active button is Button 1' })
    ).toBeVisible();

    await expect(page.getByRole('tooltip', { name: 'A' })).toBeVisible();
    await expect(page.getByRole('tooltip', { name: 'B' })).toBeVisible();

    await component.press('B');
    await expect(page.getByRole('tooltip', { name: 'C' })).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'active button is Button 2' })
    ).toBeVisible();
  });
});

test.describe('keytips should have invoking events', () => {
  test('it should invoke on keyup event', async ({ mount, page }) => {
    await mount(
      <KeytipsBasicExample invokeEvent="keyup" startSequence="alt+meta" />
    );
    const tooltip = page.getByRole('tooltip');
    await page.keyboard.down('Alt');
    await page.keyboard.down('Meta');
    await expect(tooltip).toBeHidden();
    await page.keyboard.press('Alt+Meta');
    await expect(tooltip).toBeVisible();
  });

  test('it should invoke on keydown event', async ({ mount, page }) => {
    await mount(<KeytipsBasicExample startSequence="alt+meta" />);
    const tooltip = page.getByRole('tooltip');
    await page.keyboard.up('Alt');
    await page.keyboard.up('Meta');
    await expect(tooltip).toBeHidden();
    await page.keyboard.down('Alt');
    await page.keyboard.down('Meta');
    await expect(tooltip).toBeVisible();
  });
});
