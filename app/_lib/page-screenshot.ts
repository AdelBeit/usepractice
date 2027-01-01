import { FEEDBACK_SCREENSHOT_MAX_LENGTH, FEEDBACK_SCREENSHOT_MAX_WIDTH, FEEDBACK_SCREENSHOT_TIMEOUT_MS } from "./constants";

// An element with no size can still have visible children, so it counts as on screen.
function isOnScreen(element: Element) {
  const { top, right, bottom, left, width, height } = element.getBoundingClientRect();
  return width === 0 || height === 0 || (bottom > 0 && top < window.innerHeight && right > 0 && left < window.innerWidth);
}

async function drawPage(): Promise<string | null> {
  // Dialogs render outside this element, so they are not in the picture.
  const root = document.getElementById("app-root");
  if (!root) return null;
  const { innerWidth: width, innerHeight: height, scrollX, scrollY } = window;
  const { domToJpeg } = await import("modern-screenshot");
  const url = await domToJpeg(root, {
    width,
    height,
    scale: Math.min(1, FEEDBACK_SCREENSHOT_MAX_WIDTH / width),
    quality: 0.8,
    backgroundColor: getComputedStyle(document.body).backgroundColor,
    style: { transform: `translate(${-scrollX}px, ${-scrollY}px)`, transformOrigin: "0 0" },
    features: { restoreScrollPosition: true },
    // Copying an element is slow. One that is off screen is copied empty, so it still takes up its space.
    filter: (node) => node === root || !node.parentElement || node.parentElement === root || isOnScreen(node.parentElement),
  });
  return url.slice(url.indexOf(",") + 1);
}

// The visible part of the page, redrawn from its elements, as a base64 JPEG. Null when it cannot be drawn in time, so feedback still goes out without it.
export async function takeScreenshot(): Promise<string | null> {
  const tooSlow = new Promise<null>((resolve) => setTimeout(resolve, FEEDBACK_SCREENSHOT_TIMEOUT_MS, null));
  const screenshot = await Promise.race([drawPage().catch(() => null), tooSlow]);
  return screenshot && screenshot.length <= FEEDBACK_SCREENSHOT_MAX_LENGTH ? screenshot : null;
}
