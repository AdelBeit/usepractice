const LOADS = 3;
const pages = JSON.parse(process.env.PAGES);
const isProblem = (page) => page.split("/").length > 2;

// Lighthouse's presets don't slow the network on real loads.
const network = (latency, download, upload) => ({ requestLatencyMs: latency, downloadThroughputKbps: download, uploadThroughputKbps: upload });

const DESKTOP = { preset: "desktop", throttling: { ...network(40, 10240, 10240), cpuSlowdownMultiplier: 1 } };
const SETS = {
  "desktop-empty-cache": { pages, settings: DESKTOP },
  "desktop-browser-cache": { pages, settings: { ...DESKTOP, disableStorageReset: true } },
  phone: { pages: [pages.find(isProblem) ?? pages[0]], settings: { throttling: { ...network(150, 1638, 750), cpuSlowdownMultiplier: 4 } } },
};
const { pages: tested, settings } = SETS[process.env.SPEED_SET];
const urls = tested.map((page) => process.env.SITE_URL + page);

module.exports = {
  ci: {
    collect: {
      // numberOfRuns would run the script only once per URL.
      url: Array.from({ length: LOADS }, () => urls).flat(),
      numberOfRuns: 1,
      chromePath: "/usr/bin/google-chrome",
      puppeteerScript: "speed/before-load.cjs",
      settings: {
        ...settings,
        throttlingMethod: "devtools",
        // Vercel adds its toolbar to previews only.
        extraHeaders: JSON.stringify({ "x-vercel-skip-toolbar": "1" }),
        onlyAudits: ["metrics", "first-contentful-paint", "largest-contentful-paint", "total-blocking-time", "cumulative-layout-shift"],
      },
    },
  },
};
