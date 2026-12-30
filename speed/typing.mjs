// Times how long one problem page takes until text typed into the editor shows up in it.
// Every problem uses the same editor, so one problem is enough.
import { appendFileSync } from "node:fs";
import puppeteer from "puppeteer-core";
import beforeLoad from "./before-load.cjs";
import config from "./lighthouserc.cjs";

const { chromePath, settings } = config.ci.collect;
const { requestLatencyMs, downloadThroughputKbps, uploadThroughputKbps, cpuSlowdownMultiplier } = settings.throttling;
const { PAGES, SITE_URL, SPEED_SET } = process.env;
const LOADS = 4;
const TEXT = "zqzq";
const TIMEOUT_MS = 60_000;

async function timeTyping(page, url) {
  const started = Date.now();
  const opened = page.goto(url);
  opened.catch(() => {});
  while (Date.now() - started < TIMEOUT_MS) {
    const focused = await page
      .evaluate((href) => {
        const editor = location.href === href && document.querySelector(".cm-content");
        if (!editor) return false;
        editor.focus();
        return document.activeElement === editor;
      }, url)
      .catch(() => false);
    if (focused) {
      await page.keyboard.sendCharacter(TEXT);
      const shownAt = await page.evaluate((text) => (document.querySelector(".cm-content")?.textContent.includes(text) ? performance.now() : 0), TEXT);
      if (shownAt) {
        await opened;
        return Math.round(shownAt);
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  throw new Error(`Typing never registered on ${url}`);
}

const problem = JSON.parse(PAGES).find((page) => page.split("/").length > 2);
const times = [];
const browser = await puppeteer.launch({ executablePath: chromePath, args: ["--no-sandbox"], defaultViewport: { width: 1350, height: 940 } });
try {
  const page = await browser.newPage();
  const session = await page.createCDPSession();
  await page.setExtraHTTPHeaders(JSON.parse(settings.extraHeaders));
  await page.emulateNetworkConditions({ latency: requestLatencyMs, download: (downloadThroughputKbps * 1024) / 8, upload: (uploadThroughputKbps * 1024) / 8 });
  await page.emulateCPUThrottling(cpuSlowdownMultiplier);
  while (problem && times.length < LOADS) {
    const url = SITE_URL + problem;
    await page.goto("about:blank");
    await beforeLoad(browser, { url });
    await page.bringToFront();
    // The editor saves what was typed, so each load starts without the text of the last one.
    await session.send("Storage.clearDataForOrigin", { origin: SITE_URL, storageTypes: "local_storage,indexeddb" });
    if (!settings.disableStorageReset) await session.send("Network.clearBrowserCache");
    times.push(await timeTyping(page, url));
  }
} finally {
  await browser.close();
}

const line = JSON.stringify(problem ? { [problem]: times } : {});
console.log(line);
appendFileSync(process.env.GITHUB_OUTPUT, `typing-${SPEED_SET}=${line}\n`);
