import type { FileMap } from "./runner-types";

const FOLDER = "/lazy-files/";
export const LAZY_FILE_PATH = `${FOLDER}:name`;

// What the fake server has to serve. Each run replaces it.
let served: FileMap = {};

export function serveLazyFiles(files: FileMap) {
  served = files;
}

export function readLazyFile(name: string): string | undefined {
  return served[name];
}

// Goes through the network, so it shows in the browser's Network tab.
export async function downloadLazyFile(name: string): Promise<string> {
  const response = await fetch(FOLDER + name);
  if (!response.ok) throw new Error(`Could not download ${name} (HTTP ${response.status})`);
  return response.text();
}
