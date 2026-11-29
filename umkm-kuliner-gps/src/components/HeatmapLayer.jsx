import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import * as LeafletHeat from 'leaflet.heat';

export default function HeatmapLayer({ points, options = {} }) {
  const map = useMap();

  useEffect(() => {
    if (!points || points.length === 0) return;

    const defaultOptions = {
      radius: 30,
      blur: 20,
      maxZoom: 17,
      max: 1.0,
    };

    const mergedOptions = { ...defaultOptions, ...options };
    const HeatLayerClass = LeafletHeat.HeatLayer || LeafletHeat.default;
    const layer = HeatLayerClass
      ? new HeatLayerClass(points, mergedOptions)
      : L.heatLayer(points, mergedOptions);

    layer.addTo(map);

    return () => {
      map.removeLayer(layer);
    };
  }, [map, points, options]);

  return null;
}
