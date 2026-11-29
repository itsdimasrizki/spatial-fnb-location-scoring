import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import HeatmapLayer from '../HeatmapLayer';

const mockRemoveLayer = vi.fn();
const mockAddTo = vi.fn();
const mockMap = { removeLayer: mockRemoveLayer };

vi.mock('react-leaflet', () => ({
  useMap: () => mockMap,
}));

vi.mock('leaflet.heat', () => {
  class MockHeatLayer {
    constructor(points, options) {
      this.points = points;
      this.options = options;
    }
    addTo(map) {
      mockAddTo(map, this.points, this.options);
      return this;
    }
  }
  return { HeatLayer: MockHeatLayer, default: MockHeatLayer };
});

describe('HeatmapLayer (F6)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does not add heat layer when points array is empty and removes layer on unmount', () => {
    const { rerender, unmount } = render(<HeatmapLayer points={[]} />);
    expect(mockAddTo).not.toHaveBeenCalled();

    const pts = [
      [-7.7956, 110.3695, 1.0],
      [-7.7960, 110.3700, 0.8],
    ];
    rerender(<HeatmapLayer points={pts} options={{ radius: 25 }} />);
    expect(mockAddTo).toHaveBeenCalledTimes(1);

    unmount();
    expect(mockRemoveLayer).toHaveBeenCalledTimes(1);
  });
});
