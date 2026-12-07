const fixture = new URL("./fixtures/", import.meta.url);

async function fingerprint(bytes) {
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  const sha256 = Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join("");
  return { size: bytes.byteLength, sha256 };
}

/** The loader receives a URL and returns an ArrayBuffer or Uint8Array. */
export async function verifyImageOutputs(load = async (url) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status} from ${url}`);
  return response.arrayBuffer();
}) {
  const manifest = JSON.parse(new TextDecoder().decode(await load(new URL("measurements.json", fixture))));
  const rows = [];
  for (const record of manifest.records) {
    const input = await fingerprint(await load(new URL(record.input, fixture)));
    const output = await fingerprint(await load(new URL(record.output, fixture)));
    const retained = input.sha256 === output.sha256;
    if (input.size !== record.inputBytes || input.sha256 !== record.inputSha256 ||
        output.size !== record.outputBytes || output.sha256 !== record.outputSha256 ||
        retained !== record.originalRetained || output.size > input.size) {
      throw new Error(`Fixture mismatch for ${record.mode} / ${record.input}`);
    }
    rows.push({ mode: record.mode, input: record.input, inputBytes: input.size, outputBytes: output.size, retained });
  }
  return { observedAt: manifest.observedAt, browser: manifest.browser, rows };
}

if (typeof process !== "undefined" && process.argv[1]) {
  const { pathToFileURL } = await import("node:url");
  if (import.meta.url === pathToFileURL(process.argv[1]).href) {
    const { readFile } = await import("node:fs/promises");
    const { observedAt, browser, rows } = await verifyImageOutputs(readFile);
    console.log(`Original observation: ${observedAt} (Chromium ${browser})`);
    console.table(rows);
  }
}
