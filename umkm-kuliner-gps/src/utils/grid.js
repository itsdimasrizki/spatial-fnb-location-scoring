export const MAX_GRID_CELLS = 2500;

export function generateGrid(bounds, cellSizeMeters = 200, maxCells = MAX_GRID_CELLS) {
  if (
    !bounds ||
    cellSizeMeters <= 0 ||
    bounds.south >= bounds.north ||
    bounds.west >= bounds.east ||
    !Number.isFinite(bounds.south) ||
    !Number.isFinite(bounds.north) ||
    !Number.isFinite(bounds.west) ||
    !Number.isFinite(bounds.east)
  ) {
    return [];
  }

  const midLat = (bounds.south + bounds.north) / 2;
  const cosMidLat = Math.max(Math.cos((midLat * Math.PI) / 180), 0.01);
  const heightMeters = (bounds.north - bounds.south) * 111320;
  const widthMeters = (bounds.east - bounds.west) * 111320 * cosMidLat;

  const estRows = Math.ceil(heightMeters / cellSizeMeters);
  const estCols = Math.ceil(widthMeters / cellSizeMeters);
  const estTotal = estRows * estCols;

  let effectiveCellSize = cellSizeMeters;
  if (maxCells > 0 && estTotal > maxCells) {
    const scaleFactor = Math.sqrt(estTotal / maxCells);
    effectiveCellSize = cellSizeMeters * scaleFactor;
  }

  const grid = [];
  const latStep = effectiveCellSize / 111320;

  let lat = bounds.south;
  while (lat < bounds.north && (maxCells <= 0 || grid.length < maxCells)) {
    const lngStep =
      effectiveCellSize / (111320 * Math.max(Math.cos((lat * Math.PI) / 180), 0.01));
    let lng = bounds.west;

    while (lng < bounds.east && (maxCells <= 0 || grid.length < maxCells)) {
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
