const opened = new Set();

async function signIn(page) {
  await page.setExtraHTTPHeaders({
    "x-vercel-protection-bypass": process.env.VERCEL_AUTOMATION_BYPASS_SECRET,
    "x-vercel-set-bypass-cookie": "true",
  });
  await page.goto(`${process.env.SITE_URL}/icon.png`);
  await page.setExtraHTTPHeaders({});
}

// Reused connections make a load look faster than a real visit.
async function closeConnections(page) {
  await page.goto("chrome://net-internals/#sockets");
  await page.waitForSelector("#sockets-view-flush-button");
  await page.$eval("#sockets-view-flush-button", (button) => button.click());
  await page.$eval("#dns-view-clear-cache", (button) => button.click());
}

// Lighthouse runs this before every load. The first visit fills the CDN and browser caches.
// Only the sign-in request carries the secret, which keeps it out of the reports.
module.exports = async (browser, { url }) => {
  const page = await browser.newPage();
  if (!opened.has(url)) {
    // Manual runs test the live site, which is public and needs no secret.
    if (process.env.VERCEL_AUTOMATION_BYPASS_SECRET) await signIn(page);
    const response = await page.goto(url, { waitUntil: "networkidle0" });
    if (!response.ok() || page.url() !== url) throw new Error(`The page did not open: ${response.status()}`);
    opened.add(url);
  }
  await closeConnections(page);
  await page.close();
};
