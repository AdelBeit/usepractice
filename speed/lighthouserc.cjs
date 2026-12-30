const LIVE = "https://practice.clutchup.dev";
const LOADS = 3;
const pages = JSON.parse(process.env.PAGES);
const isProblem = (page) => page.split("/").length > 2;

// Lighthouse's presets leave the network unthrottled when it measures real loads, so the speeds are set here.
const network = (latency, download, upload) => ({ requestLatencyMs: latency, downloadThroughputKbps: download, uploadThroughputKbps: upload });

const DESKTOP = { preset: "desktop", throttling: { ...network(40, 10240, 10240), cpuSlowdownMultiplier: 1 } };
const SETS = {
  "desktop-empty-cache": { pages, settings: DESKTOP },
  "desktop-browser-cache": { pages, settings: { ...DESKTOP, disableStorageReset: true } },
  phone: { pages: pages.filter(isProblem).slice(0, 1), settings: { throttling: { ...network(150, 1638, 750), cpuSlowdownMultiplier: 4 } } },
};
const { pages: tested, settings } = SETS[process.env.SPEED_SET];
const urls = tested.flatMap((page) => [LIVE + page, process.env.PREVIEW_URL + page]);

module.exports = {
  ci: {
    collect: {
      // The script runs once per listed URL, so each load is listed on its own.
      url: Array.from({ length: LOADS }, () => urls).flat(),
      numberOfRuns: 1,
      chromePath: "/usr/bin/google-chrome",
      puppeteerScript: "speed/before-load.cjs",
      settings: {
        ...settings,
        throttlingMethod: "devtools",
        // Previews load Vercel's toolbar, which the live site does not have.
        extraHeaders: JSON.stringify({ "x-vercel-skip-toolbar": "1" }),
        onlyAudits: ["metrics", "first-contentful-paint", "largest-contentful-paint", "total-blocking-time", "cumulative-layout-shift"],
      },
    },
  },
};
