const opened = new Set();

async function signIn(page) {
  await page.setExtraHTTPHeaders({
    "x-vercel-protection-bypass": process.env.VERCEL_AUTOMATION_BYPASS_SECRET,
    "x-vercel-set-bypass-cookie": "true",
  });
  await page.goto(`${process.env.PREVIEW_URL}/icon.png`);
  await page.setExtraHTTPHeaders({});
}

// Without this, a load reuses the last one's connection and looks faster than a real visit.
async function closeConnections(page) {
  await page.goto("chrome://net-internals/#sockets");
  await page.waitForSelector("#sockets-view-flush-button");
  await page.$eval("#sockets-view-flush-button", (button) => button.click());
  await page.$eval("#dns-view-clear-cache", (button) => button.click());
}

// Runs before every load, in the browser Lighthouse uses. The first time, it opens the page once to fill the CDN and browser caches.
// The secret only goes out with the sign-in request, so it never reaches Lighthouse or its reports.
module.exports = async (browser, { url }) => {
  const page = await browser.newPage();
  if (!opened.has(url)) {
    if (url.startsWith(process.env.PREVIEW_URL)) await signIn(page);
    const response = await page.goto(url, { waitUntil: "networkidle0" });
    if (!response.ok() || page.url() !== url) throw new Error(`The page did not open: ${response.status()}`);
    opened.add(url);
  }
  await closeConnections(page);
  await page.close();
};
