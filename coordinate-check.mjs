const radiusMetres = 6_371_008.8
const examples = [
  ['Beijing sample', [116.397451, 39.909187], [116.40369462506392, 39.9105905096323], [116.39745064188597, 39.9091863991633]],
  ['Shanghai sample', [121.4737, 31.2304], [121.47822305927693, 31.22845773757727], [121.47371515504965, 31.2304134258925]],
  ['Outside the formula rectangle', [-0.1276, 51.5072], [-0.1276, 51.5072], [-0.1276, 51.5072]],
  ['Inside the east edge', [137.83469, 35], [137.83968291393194, 34.99959424679703], [137.83968291393194, 34.99959424679703]],
  ['Outside the east edge', [137.83471, 35], [137.83471, 35], [137.83471, 35]],
]

function parsePair(text, order) {
  const parts = text.split(',').map(part => part.trim())
  if (parts.length !== 2 || parts.some(part => !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(part))) {
    throw new Error('Each pair must contain two comma-separated decimal numbers')
  }
  const numbers = parts.map(Number)
  const [longitude, latitude] = order === 'lon-lat' ? numbers : numbers.reverse()
  if (!Number.isFinite(longitude) || !Number.isFinite(latitude) || Math.abs(longitude) > 180 || Math.abs(latitude) > 90) {
    throw new Error('Coordinate outside longitude ±180° or latitude ±90°')
  }
  return [longitude, latitude]
}

function distanceMetres([lon1, lat1], [lon2, lat2]) {
  const radians = Math.PI / 180
  const latitudeTerm = Math.sin((lat2 - lat1) * radians / 2) ** 2
  const longitudeTerm = Math.sin((lon2 - lon1) * radians / 2) ** 2
  const sum = latitudeTerm + Math.cos(lat1 * radians) * Math.cos(lat2 * radians) * longitudeTerm
  return 2 * radiusMetres * Math.asin(Math.sqrt(Math.min(1, Math.max(0, sum))))
}

const args = process.argv.slice(2)
try {
  if (args.length === 0) {
    console.table(examples.map(([sample, source, gcj, returned]) => ({
      sample,
      'forward shift (m)': distanceMetres(source, gcj).toFixed(3),
      'round-trip residual (m)': distanceMetres(source, returned).toFixed(3),
    })))
  } else if (args.length === 1 && args[0] === '--help') {
    console.log('Usage: node coordinate-check.mjs [--order=lon-lat|--order=lat-lon pair pair]')
  } else {
    const order = args[0].match(/^--order=(lon-lat|lat-lon)$/)?.[1]
    if (!order || args.length !== 3) throw new Error('Supply an explicit axis order followed by exactly two pairs. See --help.')
    const [first, second] = args.slice(1).map(pair => parsePair(pair, order))
    console.log(JSON.stringify({ first, second, distanceMetres: Number(distanceMetres(first, second).toFixed(3)) }, null, 2))
  }
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
