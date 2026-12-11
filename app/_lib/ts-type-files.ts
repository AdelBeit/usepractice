import { tsTypesUrls } from "./ts-types-urls";

// An error keeps its name when it crosses from the worker, which tells this failure apart from a crash.
export const TYPE_FILES_ERROR = "TypeFilesError";

async function fetchFile(url: string): Promise<Record<string, string>> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response.json();
}

// Both files or neither, so type checking never starts without its types.
export async function fetchTypeFiles() {
  const urls = tsTypesUrls();
  try {
    return await Promise.all([fetchFile(urls.lib), fetchFile(urls.packages)]);
  } catch (cause) {
    const error = new Error(`The type files did not load. ${cause}`);
    error.name = TYPE_FILES_ERROR;
    throw error;
  }
}
