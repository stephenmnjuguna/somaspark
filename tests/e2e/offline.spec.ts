import { expect, test } from "@playwright/test";

test("the homepage and its optimised images stay available offline after a first visit", async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    await page.goto("/");
    await page.waitForFunction(async () => {
      if (!("serviceWorker" in navigator)) return false;
      const registration = await navigator.serviceWorker.ready;
      return Boolean(registration.active);
    });
    // Reload so the freshly activated worker controls this page.
    await page.reload();

    await expect
      .poll(
        () =>
          page.evaluate(async () => {
            const names = await caches.keys();
            if (!names.includes("somaspark-v2")) return [];
            const cache = await caches.open("somaspark-v2");
            return (await cache.keys()).map((request) => new URL(request.url).pathname);
          }),
        { timeout: 20_000 },
      )
      .toEqual(
        expect.arrayContaining([
          expect.stringMatching(/^\/$/),
          expect.stringMatching(/^\/_next\/image/),
        ]),
      );

    await context.setOffline(true);
    await page.reload();

    await expect(
      page.getByAltText("Children laughing around a laptop under a tree"),
    ).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Discovery Lab" })).toBeVisible();
    await expect(
      page.getByAltText("Children laughing around a laptop under a tree"),
    ).toHaveJSProperty("complete", true);
  } finally {
    await context.setOffline(false);
    await context.close();
  }
});
