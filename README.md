# SonicToolLab local benchmarks

Dependency-free checks for browser-side work. The scripts run locally. The image checker verifies a frozen sample set from an actual Chromium run.

| Check | What to compare | Article and live demo |
| --- | --- | --- |
| JSON IDs | Two adjacent numeric IDs collapse to one JavaScript Number. String IDs remain distinct, and source-aware revivers can recover the original tokens. | [JSON ID collision walkthrough](https://sonictoollab.com/articles/json-large-integer-ids) · [JSON Formatter](https://sonictoollab.com/tools/json-formatter) |
| Image outputs | Compare the original and three compression modes by byte count and SHA-256. Identical digests confirm when the tool retained the original file. | [Image compression field guide and evidence](https://sonictoollab.com/articles/image-compression#asset-acceptance) · [Image Compressor](https://sonictoollab.com/tools/image-compressor) |
| Coordinate distances | Recheck stored WGS-84/GCJ-02 samples, or measure the distance between two explicit-order pairs. | [Coordinate conversion field guide and benchmark](https://sonictoollab.com/articles/coord-systems) · [Coordinate Converter](https://sonictoollab.com/tools/coord-converter) |

## Run on Node.js 22 or newer

```sh
node json-id-benchmark.mjs
node image-output-benchmark.mjs
node coordinate-check.mjs
node coordinate-check.mjs --order=lat-lon "39.909187,116.397451" "39.910591,116.403695"
```

In a browser, serve this directory locally with `python -m http.server 8000`, then run the following in the console on that local server.

```js
const { measureJsonIds } = await import("/json-id-benchmark.mjs")
console.log(measureJsonIds())
const { verifyImageOutputs } = await import("/image-output-benchmark.mjs")
console.table((await verifyImageOutputs()).rows)
```

The JSON check reports source-token capability separately so older engines can still show the collision and the string-ID control. The image check verifies existing outputs; for a new encoder run, upload the matching files from `fixtures/` in the live demo and compare its outputs. Byte counts can vary by browser and encoder. Compare fine text, gradients, and transparent edges separately when making an editorial or design decision.

The coordinate CLI reports spherical distance using a mean Earth radius. Its default examples are fixed pairs produced by the site's conversion functions. Custom pairs must explicitly use the same axis order. The script does not convert between datums, identify a coordinate system, check provider accuracy, or infer a valid axis order when both values fit both ranges.

The code is MIT licensed. The included public synthetic image fixtures and their recorded measurements are CC0-1.0. The experiment date and browser version are recorded in the fixture manifest.
