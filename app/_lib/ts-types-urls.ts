export function tsTypesUrls() {
  const version = process.env.NEXT_PUBLIC_TYPES_VERSION;
  return { lib: `/api/ts-types/lib?v=${version}`, packages: `/api/ts-types/packages?v=${version}` };
}
