import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import {
  DEFAULT_CENTER,
  DEFAULT_ZOOM,
  COMPETITOR_HEAT_GRADIENT,
  DEMAND_HEAT_GRADIENT,
} from '../utils/constants';
import { useGeolocation } from '../hooks/useGeolocation';
import { useOverpass } from '../hooks/useOverpass';
import { useVisitStore } from '../hooks/useVisitStore';
import { useScoring } from '../hooks/useScoring';
import AnalysisSidebar from '../components/AnalysisSidebar';
import KulinerMarkers from '../components/KulinerMarkers';
import HeatmapLayer from '../components/HeatmapLayer';
import ZoneRectangles from '../components/ZoneRectangles';

function MapRefBridge({ mapRef, flyTarget }) {
  const map = useMap();

  useEffect(() => {
    mapRef.current = map;
  }, [map, mapRef]);

  useEffect(() => {
    if (flyTarget) {
      map.flyTo([flyTarget.lat, flyTarget.lng], flyTarget.zoom || 16, { duration: 0.6 });
    }
  }, [map, flyTarget]);

  return null;
}

export default function AnalysisPage() {
  const { position, detectLocation } = useGeolocation();
  const { data: competitors, loading, fetchKuliner } = useOverpass();
  const { visits, clearVisits, loadSimulatedData } = useVisitStore();
  const { calculateZones } = useScoring();

  const mapRef = useRef(null);
  const [flyTarget, setFlyTarget] = useState(null);
  const [zones, setZones] = useState([]);
  const [layers, setLayers] = useState({
    showMarkers: true,
    showCompetitorHeat: true,
    showDemandHeat: true,
    showZones: true,
  });

  const activeCenter = position || { lat: DEFAULT_CENTER[0], lng: DEFAULT_CENTER[1] };

  useEffect(() => {
    detectLocation();
  }, [detectLocation]);

  useEffect(() => {
    fetchKuliner(activeCenter.lat, activeCenter.lng, 3000, 'all');
  }, [activeCenter.lat, activeCenter.lng, fetchKuliner]);

  const competitorHeatPoints = useMemo(
    () => competitors.map((c) => [c.latitude, c.longitude, 0.8]),
    [competitors]
  );

  const demandHeatPoints = useMemo(
    () => visits.map((v) => [v.lat, v.lng, 0.7]),
    [visits]
  );

  const handleToggleLayer = useCallback((key) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleCalculateZones = useCallback(() => {
    const bounds = mapRef.current?.getBounds?.() || {
      south: activeCenter.lat - 0.015,
      north: activeCenter.lat + 0.015,
      west: activeCenter.lng - 0.015,
      east: activeCenter.lng + 0.015,
    };
    const scored = calculateZones(bounds, competitors, visits);
    setZones(scored);
  }, [activeCenter.lat, activeCenter.lng, calculateZones, competitors, visits]);

  const handleSimulate = useCallback(() => {
    loadSimulatedData(activeCenter.lat, activeCenter.lng, 500);
  }, [activeCenter.lat, activeCenter.lng, loadSimulatedData]);

  const handleReset = useCallback(() => {
    clearVisits();
    setZones([]);
  }, [clearVisits]);

  const handleSelectZone = useCallback((zone) => {
    setFlyTarget({ lat: zone.center[0], lng: zone.center[1], zoom: 16 });
  }, []);

  return (
    <div className="h-full flex flex-col md:flex-row">
      <AnalysisSidebar
        layers={layers}
        onToggleLayer={handleToggleLayer}
        onCalculateZones={handleCalculateZones}
        onSimulate={handleSimulate}
        onReset={handleReset}
        zones={zones}
        competitorCount={competitors.length}
        visitCount={visits.length}
        loading={loading}
        onSelectZone={handleSelectZone}
      />

      <div className="flex-1 h-1/2 md:h-full relative">
        <MapContainer
          center={[activeCenter.lat, activeCenter.lng]}
          zoom={DEFAULT_ZOOM}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapRefBridge mapRef={mapRef} flyTarget={flyTarget} />
          {layers.showMarkers && <KulinerMarkers items={competitors} />}
          {layers.showCompetitorHeat && (
            <HeatmapLayer
              points={competitorHeatPoints}
              options={{ gradient: COMPETITOR_HEAT_GRADIENT }}
            />
          )}
          {layers.showDemandHeat && (
            <HeatmapLayer
              points={demandHeatPoints}
              options={{ gradient: DEMAND_HEAT_GRADIENT }}
            />
          )}
          {layers.showZones && <ZoneRectangles zones={zones} />}
        </MapContainer>
      </div>
    </div>
  );
}
