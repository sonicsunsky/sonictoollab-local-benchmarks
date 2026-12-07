export function measureJsonIds() {
  const originalIds = ["9007199254740992", "9007199254740993"];
  const raw = `[{"id":${originalIds[0]}},{"id":${originalIds[1]}}]`;
  const parsed = JSON.parse(raw);
  const countDistinctIds = (rows) => new Set(rows.map(({ id }) => id)).size;
  const quoted = JSON.parse(JSON.stringify(originalIds.map((id) => ({ id }))));
  const hasSource = JSON.parse("9007199254740993", (_, value, context) => context?.source ?? value) === originalIds[1];
  const restored = hasSource
    ? JSON.parse(raw, (key, value, context) => key === "id" ? context.source : value)
    : null;

  const result = {
    originalIds,
    numberIds: parsed.map(({ id }) => id),
    distinctNumberIds: countDistinctIds(parsed),
    distinctStringIds: countDistinctIds(quoted),
    reviverSourceAvailable: hasSource,
    restoredIds: restored?.map(({ id }) => id) ?? null,
  };
  if (result.distinctNumberIds !== 1 || result.distinctStringIds !== 2 ||
      (restored && result.restoredIds.some((value, index) => value !== originalIds[index]))) {
    throw new Error("JSON ID precision check differed from the expected result");
  }
  return result;
}

if (typeof process !== "undefined" && process.argv[1]) {
  const { pathToFileURL } = await import("node:url");
  if (import.meta.url === pathToFileURL(process.argv[1]).href) {
    console.log(JSON.stringify(measureJsonIds(), null, 2));
  }
}
