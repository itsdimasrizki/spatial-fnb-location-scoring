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
import UserMarker from '../components/UserMarker';
import { MapClickHandler, RefreshLocationButton } from '../components/MapLocationControls';

function MapRefBridge({ mapRef, flyTarget }) {
  const map = useMap();

  useEffect(() => {
    mapRef.current = map;
  }, [map, mapRef]);

  useEffect(() => {
    if (flyTarget) {
      map.flyTo([flyTarget.lat, flyTarget.lng], flyTarget.zoom || DEFAULT_ZOOM, { duration: 0.6 });
    }
  }, [map, flyTarget]);

  return null;
}

export default function AnalysisPage() {
  const {
    position,
    accuracy,
    loading: geoLoading,
    isManual,
    detectLocation,
    setManualPosition,
  } = useGeolocation();
  const { data: competitors, loading, error, fetchKuliner } = useOverpass();
  const { visits, clearVisits, loadSimulatedData } = useVisitStore();
  const { calculateZones } = useScoring();

  const mapRef = useRef(null);
  const [flyTarget, setFlyTarget] = useState(null);
  const [zones, setZones] = useState([]);
  const [selectedZone, setSelectedZone] = useState(null);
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
    if (!position || geoLoading) return;
    if (!isManual) {
      setFlyTarget({ lat: position.lat, lng: position.lng, zoom: DEFAULT_ZOOM });
    }
    fetchKuliner(position.lat, position.lng, 3000, 'all');
  }, [position, geoLoading, isManual, fetchKuliner]);

  const handleMapClick = useCallback(
    (lat, lng) => {
      setManualPosition(lat, lng);
    },
    [setManualPosition]
  );

  const handleRefreshGps = useCallback(() => {
    if (position) {
      setFlyTarget({ lat: position.lat, lng: position.lng, zoom: DEFAULT_ZOOM, ts: Date.now() });
    }
    detectLocation();
  }, [detectLocation, position]);

  const handleRetryFetch = useCallback(() => {
    fetchKuliner(activeCenter.lat, activeCenter.lng, 3000, 'all', { forceRefresh: true });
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
    const rawBounds = mapRef.current?.getBounds?.();
    let bounds = rawBounds
      ? typeof rawBounds.getSouth === 'function'
        ? {
            south: rawBounds.getSouth(),
            north: rawBounds.getNorth(),
            west: rawBounds.getWest(),
            east: rawBounds.getEast(),
          }
        : rawBounds
      : null;

    const containsActiveCenter =
      bounds &&
      activeCenter.lat >= bounds.south - 0.05 &&
      activeCenter.lat <= bounds.north + 0.05 &&
      activeCenter.lng >= bounds.west - 0.05 &&
      activeCenter.lng <= bounds.east + 0.05;

    if (!bounds || !containsActiveCenter) {
      bounds = {
        south: activeCenter.lat - 0.015,
        north: activeCenter.lat + 0.015,
        west: activeCenter.lng - 0.015,
        east: activeCenter.lng + 0.015,
      };
    }

    const scored = calculateZones(bounds, competitors, visits);
    setZones(scored);
    setSelectedZone(null);
  }, [activeCenter.lat, activeCenter.lng, calculateZones, competitors, visits]);

  const handleSimulate = useCallback(() => {
    loadSimulatedData(activeCenter.lat, activeCenter.lng, 500);
    if (error && !loading) {
      fetchKuliner(activeCenter.lat, activeCenter.lng, 3000, 'all', { forceRefresh: true });
    }
  }, [activeCenter.lat, activeCenter.lng, error, loading, fetchKuliner, loadSimulatedData]);

  const handleReset = useCallback(() => {
    clearVisits();
    setZones([]);
    setSelectedZone(null);
  }, [clearVisits]);

  const handleSelectZone = useCallback((zone) => {
    setSelectedZone(zone);
    setLayers((prev) => (prev.showZones ? prev : { ...prev, showZones: true }));
    setFlyTarget({ lat: zone.center[0], lng: zone.center[1], zoom: 16, ts: Date.now() });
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
        error={error}
        onRetryFetch={handleRetryFetch}
        selectedZone={selectedZone}
        onSelectZone={handleSelectZone}
      />

      <div className="flex-1 h-1/2 md:h-full relative">
        <RefreshLocationButton
          onRefresh={handleRefreshGps}
          loading={geoLoading}
          isManual={isManual}
        />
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
          <MapClickHandler onSelectLocation={handleMapClick} />
          <UserMarker position={position} accuracy={accuracy} isManual={isManual} />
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
          {layers.showZones && (
            <ZoneRectangles
              zones={zones}
              selectedZone={selectedZone}
              onSelectZone={handleSelectZone}
            />
          )}
        </MapContainer>
      </div>
    </div>
  );
}
