import { useState, useEffect, useCallback, useRef } from 'react';
import { MapContainer, TileLayer, Circle, useMap } from 'react-leaflet';
import { DEFAULT_CENTER, DEFAULT_ZOOM } from '../utils/constants';
import { useGeolocation } from '../hooks/useGeolocation';
import { useOverpass } from '../hooks/useOverpass';
import { useVisitStore } from '../hooks/useVisitStore';
import SearchSidebar from '../components/SearchSidebar';
import UserMarker from '../components/UserMarker';
import KulinerMarkers from '../components/KulinerMarkers';
import { MapClickHandler, RefreshLocationButton } from '../components/MapLocationControls';

function MapFlyTo({ target }) {
  const map = useMap();

  useEffect(() => {
    if (target) {
      map.flyTo([target.lat, target.lng], target.zoom || map.getZoom?.() || DEFAULT_ZOOM, {
        duration: 0.6,
      });
    }
  }, [map, target]);

  return null;
}

export default function HomePage() {
  const {
    position,
    accuracy,
    loading: geoLoading,
    error: geoError,
    isManual,
    detectLocation,
    setManualPosition,
  } = useGeolocation();
  const { data: results, loading: searchLoading, error: searchError, fetchKuliner } =
    useOverpass();
  const { recordVisit } = useVisitStore();

  const [radius, setRadius] = useState(1000);
  const [kategori, setKategori] = useState('all');
  const [selectedId, setSelectedId] = useState(null);
  const [flyTarget, setFlyTarget] = useState(null);
  const lastRecordedGpsRef = useRef(null);

  const activeCenter = position || { lat: DEFAULT_CENTER[0], lng: DEFAULT_CENTER[1] };

  useEffect(() => {
    detectLocation();
  }, [detectLocation]);

  useEffect(() => {
    if (position && !geoLoading) {
      const posKey = `${position.lat.toFixed(6)},${position.lng.toFixed(6)}`;
      if (!geoError && !isManual && lastRecordedGpsRef.current !== posKey) {
        lastRecordedGpsRef.current = posKey;
        recordVisit(position.lat, position.lng, 'gps_detect');
      }
      if (!isManual) {
        setFlyTarget({ lat: position.lat, lng: position.lng, zoom: DEFAULT_ZOOM });
      }
      fetchKuliner(position.lat, position.lng, radius, kategori);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [position, geoError, geoLoading, isManual]);

  const handleMapClick = useCallback(
    (lat, lng) => {
      setSelectedId(null);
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

  const handleSearch = useCallback(() => {
    recordVisit(activeCenter.lat, activeCenter.lng, 'search');
    fetchKuliner(activeCenter.lat, activeCenter.lng, radius, kategori);
  }, [activeCenter.lat, activeCenter.lng, radius, kategori, fetchKuliner, recordVisit]);

  const handleSelectItem = useCallback(
    (item) => {
      setSelectedId(item.id);
      setFlyTarget({ lat: item.latitude, lng: item.longitude, zoom: 17 });
      recordVisit(item.latitude, item.longitude, 'click_marker');
    },
    [recordVisit]
  );

  const handleClickRoute = useCallback(
    (item) => {
      recordVisit(item.latitude, item.longitude, 'click_route');
    },
    [recordVisit]
  );

  return (
    <div className="h-full flex flex-col md:flex-row">
      <SearchSidebar
        position={position}
        accuracy={accuracy}
        geoLoading={geoLoading}
        geoError={geoError}
        isManual={isManual}
        radius={radius}
        onRadiusChange={setRadius}
        kategori={kategori}
        onKategoriChange={setKategori}
        onDetectLocation={handleRefreshGps}
        onSearch={handleSearch}
        results={results}
        searchLoading={searchLoading}
        searchError={searchError}
        selectedId={selectedId}
        onSelectItem={handleSelectItem}
        onClickRoute={handleClickRoute}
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
          <MapFlyTo target={flyTarget} />
          <MapClickHandler onSelectLocation={handleMapClick} />
          <UserMarker position={position} accuracy={accuracy} isManual={isManual} />
          <Circle
            center={[activeCenter.lat, activeCenter.lng]}
            radius={radius}
            interactive={false}
            pathOptions={{ color: '#2563eb', dashArray: '6 6', fillOpacity: 0.08 }}
          />
          <KulinerMarkers
            items={results}
            selectedId={selectedId}
            onSelectMarker={handleSelectItem}
            onClickRoute={handleClickRoute}
          />
        </MapContainer>
      </div>
    </div>
  );
}
