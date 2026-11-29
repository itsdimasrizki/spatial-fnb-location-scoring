export function generateGrid(bounds, cellSizeMeters = 200) {
  if (
    !bounds ||
    cellSizeMeters <= 0 ||
    bounds.south >= bounds.north ||
    bounds.west >= bounds.east
  ) {
    return [];
  }

  const grid = [];
  const latStep = cellSizeMeters / 111320;

  let lat = bounds.south;
  while (lat < bounds.north) {
    const lngStep = cellSizeMeters / (111320 * Math.cos((lat * Math.PI) / 180));
    let lng = bounds.west;

    while (lng < bounds.east) {
      grid.push({
        center: [lat + latStep / 2, lng + lngStep / 2],
        bounds: [
          [lat, lng],
          [lat + latStep, lng + lngStep],
        ],
      });
      lng += lngStep;
    }
    lat += latStep;
  }
  return grid;
}
