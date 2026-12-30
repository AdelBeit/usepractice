// Runs before Lighthouse, in the same browser: signs in to the preview, then opens the page once to fill the CDN and browser caches.
// The secret only goes out with the sign-in request, so it never reaches Lighthouse or its reports.
module.exports = async (browser, { url }) => {
  const page = await browser.newPage();
  if (url.startsWith(process.env.PREVIEW_URL)) {
    await page.setExtraHTTPHeaders({
      "x-vercel-protection-bypass": process.env.VERCEL_AUTOMATION_BYPASS_SECRET,
      "x-vercel-set-bypass-cookie": "true",
    });
    await page.goto(`${process.env.PREVIEW_URL}/icon.png`);
    await page.setExtraHTTPHeaders({});
  }
  const response = await page.goto(url, { waitUntil: "networkidle0" });
  if (!response.ok() || !page.url().startsWith(url)) throw new Error(`The page did not open: ${response.status()}`);
  await page.close();
};
