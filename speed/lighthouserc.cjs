const LIVE = "https://practice.clutchup.dev";
const pages = JSON.parse(process.env.PAGES);

// Lighthouse's presets leave the network unthrottled when it measures real loads, so the speeds are set here.
const network = (latency, download, upload) => ({ requestLatencyMs: latency, downloadThroughputKbps: download, uploadThroughputKbps: upload });

const DESKTOP = { preset: "desktop", throttling: { ...network(40, 10240, 10240), cpuSlowdownMultiplier: 1 } };
const SETS = {
  "desktop-empty-cache": { runs: 5, settings: DESKTOP },
  "desktop-browser-cache": { runs: 5, settings: { ...DESKTOP, disableStorageReset: true } },
  phone: { runs: 3, settings: { throttling: { ...network(150, 1638, 750), cpuSlowdownMultiplier: 4 } } },
};
const { runs, settings } = SETS[process.env.SPEED_SET];

module.exports = {
  ci: {
    collect: {
      url: pages.flatMap((page) => [LIVE + page, process.env.PREVIEW_URL + page]),
      numberOfRuns: runs,
      chromePath: "/usr/bin/google-chrome",
      puppeteerScript: "speed/open-page.cjs",
      settings: {
        ...settings,
        throttlingMethod: "devtools",
        // Previews load Vercel's toolbar, which the live site does not have.
        extraHeaders: { "x-vercel-skip-toolbar": "1" },
        onlyAudits: ["metrics", "first-contentful-paint", "largest-contentful-paint", "total-blocking-time", "cumulative-layout-shift"],
      },
    },
  },
};
