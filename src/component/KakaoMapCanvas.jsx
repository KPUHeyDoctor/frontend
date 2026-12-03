import { useEffect, useRef, useState } from 'react';
import { MAP_CONFIG } from '../config/constants';
import nearMarkerImage from '../img/near01.gif';

/**
 * StrictMode-safe native Kakao Maps canvas component.
 * Mounts each `kakao.maps.Map` into a dedicated child DOM node that is removed
 * on cleanup so React 18 StrictMode never leaves orphaned drag/click listeners.
 * Automatically frames hospital markers when the active viewport contains none.
 */
function KakaoMapCanvas({
  center,
  locateSeq = 0,
  manualLocateSeq = 0,
  level = MAP_CONFIG.DEFAULT_LEVEL,
  className = '',
  showCurrentLocation = false,
  currentMarkerSize = MAP_CONFIG.MARKER_SIZES.CURRENT_MAIN,
  hospitals = [],
  showMarkers = false,
  highlightNearest = false,
  nearestMarkerIndex = null,
  focusHospital = null,
  onSelectHospital,
  onViewportAdjusted,
}) {
  const hostRef = useRef(null);
  const onSelectHospitalRef = useRef(onSelectHospital);
  const onViewportAdjustedRef = useRef(onViewportAdjusted);
  const initialCenterRef = useRef(center);
  const lastAutoLocateRef = useRef(0);
  const lastManualLocateRef = useRef(0);
  const [mapInstance, setMapInstance] = useState(null);

  onSelectHospitalRef.current = onSelectHospital;
  onViewportAdjustedRef.current = onViewportAdjusted;

  const centerLat = center?.isValid() ? center.lat : MAP_CONFIG.DEFAULT_CENTER.lat;
  const centerLng = center?.isValid() ? center.lng : MAP_CONFIG.DEFAULT_CENTER.lng;
  const currentWidth = currentMarkerSize?.width ?? MAP_CONFIG.MARKER_SIZES.CURRENT_MAIN.width;
  const currentHeight = currentMarkerSize?.height ?? MAP_CONFIG.MARKER_SIZES.CURRENT_MAIN.height;

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !window.kakao?.maps?.Map || !window.kakao?.maps?.LatLng) {
      return undefined;
    }

    const mapElement = document.createElement('div');
    mapElement.style.width = '100%';
    mapElement.style.height = '100%';
    mapElement.style.position = 'relative';
    host.replaceChildren(mapElement);

    const startLat = initialCenterRef.current?.isValid()
      ? initialCenterRef.current.lat
      : MAP_CONFIG.DEFAULT_CENTER.lat;
    const startLng = initialCenterRef.current?.isValid()
      ? initialCenterRef.current.lng
      : MAP_CONFIG.DEFAULT_CENTER.lng;

    const map = new window.kakao.maps.Map(mapElement, {
      center: new window.kakao.maps.LatLng(startLat, startLng),
      level,
      draggable: true,
      scrollwheel: true,
      disableDoubleClickZoom: false,
    });
    if (typeof map.setDraggable === 'function') {
      map.setDraggable(true);
    }
    if (typeof map.setZoomable === 'function') {
      map.setZoomable(true);
    }

    lastAutoLocateRef.current = locateSeq;
    lastManualLocateRef.current = manualLocateSeq;
    setMapInstance(map);

    const handleRelayout = () => {
      if (typeof map.relayout === 'function') {
        map.relayout();
      }
    };

    const frameId = window.requestAnimationFrame(handleRelayout);
    window.addEventListener('resize', handleRelayout);

    let observer = null;
    if (typeof ResizeObserver === 'function') {
      observer = new ResizeObserver(handleRelayout);
      observer.observe(host);
    }

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleRelayout);
      observer?.disconnect();
      setMapInstance(null);
      mapElement.remove();
    };
    // Intentionally initialize once per zoom level; center updates pan imperatively.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level]);

  // Move to GPS position on manual GPS button click (always) or initial GPS lock
  // (when registered hospitals exist near the user's GPS location).
  useEffect(() => {
    if (!mapInstance || !window.kakao?.maps?.LatLng) {
      return;
    }

    const isManualTrigger =
      manualLocateSeq > 0 && manualLocateSeq !== lastManualLocateRef.current;
    const isAutoTrigger =
      locateSeq > 0 && locateSeq !== lastAutoLocateRef.current;

    if (!isManualTrigger && !isAutoTrigger) {
      return;
    }

    lastAutoLocateRef.current = locateSeq;
    lastManualLocateRef.current = manualLocateSeq;

    const hasNearbyHospital =
      Array.isArray(hospitals) &&
      hospitals.length > 0 &&
      hospitals.some((hospital) => hospital.distanceKmFrom(center) <= 15);

    if (!isManualTrigger && hospitals.length > 0 && !hasNearbyHospital) {
      onViewportAdjustedRef.current?.(
        '현재 위치 주변에 등록된 병원이 없어 등록된 시흥시 병원 위치로 표시합니다.'
      );
      return;
    }

    const nextLatLng = new window.kakao.maps.LatLng(centerLat, centerLng);
    if (isManualTrigger && typeof mapInstance.setLevel === 'function') {
      mapInstance.setLevel(level);
    }
    if (typeof mapInstance.panTo === 'function') {
      mapInstance.panTo(nextLatLng);
    } else if (typeof mapInstance.setCenter === 'function') {
      mapInstance.setCenter(nextLatLng);
    }
  }, [mapInstance, center, centerLat, centerLng, locateSeq, manualLocateSeq, hospitals, level]);

  // Smoothly pan to the hospital chosen from the list sheet or marker click.
  useEffect(() => {
    if (
      !mapInstance ||
      !focusHospital?.location?.isValid() ||
      !window.kakao?.maps?.LatLng
    ) {
      return;
    }
    const target = new window.kakao.maps.LatLng(focusHospital.lat, focusHospital.lng);
    if (typeof mapInstance.panTo === 'function') {
      mapInstance.panTo(target);
    } else if (typeof mapInstance.setCenter === 'function') {
      mapInstance.setCenter(target);
    }
  }, [mapInstance, focusHospital]);

  useEffect(() => {
    if (
      !mapInstance ||
      !showCurrentLocation ||
      !window.kakao?.maps?.Marker ||
      !window.kakao?.maps?.LatLng ||
      !window.kakao?.maps?.MarkerImage ||
      !window.kakao?.maps?.Size
    ) {
      return undefined;
    }

    const marker = new window.kakao.maps.Marker({
      map: mapInstance,
      position: new window.kakao.maps.LatLng(centerLat, centerLng),
      image: new window.kakao.maps.MarkerImage(
        MAP_CONFIG.MARKER_ICONS.CURRENT_LOCATION,
        new window.kakao.maps.Size(currentWidth, currentHeight)
      ),
      clickable: false,
      zIndex: 1,
    });

    return () => {
      marker.setMap(null);
    };
  }, [mapInstance, showCurrentLocation, centerLat, centerLng, currentWidth, currentHeight]);

  useEffect(() => {
    if (
      !mapInstance ||
      !showMarkers ||
      !Array.isArray(hospitals) ||
      hospitals.length === 0 ||
      !window.kakao?.maps?.Marker ||
      !window.kakao?.maps?.LatLng ||
      !window.kakao?.maps?.MarkerImage ||
      !window.kakao?.maps?.Size
    ) {
      return undefined;
    }

    const openImage = new window.kakao.maps.MarkerImage(
      MAP_CONFIG.MARKER_ICONS.OPEN_HOSPITAL,
      new window.kakao.maps.Size(
        MAP_CONFIG.MARKER_SIZES.STANDARD.width,
        MAP_CONFIG.MARKER_SIZES.STANDARD.height
      )
    );
    const closedImage = new window.kakao.maps.MarkerImage(
      MAP_CONFIG.MARKER_ICONS.CLOSED_HOSPITAL,
      new window.kakao.maps.Size(
        MAP_CONFIG.MARKER_SIZES.STANDARD.width,
        MAP_CONFIG.MARKER_SIZES.STANDARD.height
      )
    );
    const nearestImage = new window.kakao.maps.MarkerImage(
      nearMarkerImage,
      new window.kakao.maps.Size(
        MAP_CONFIG.MARKER_SIZES.NEAREST.width,
        MAP_CONFIG.MARKER_SIZES.NEAREST.height
      )
    );

    const created = [];
    const validPositions = [];

    hospitals.forEach((hospital, index) => {
      if (!hospital?.location?.isValid()) {
        return;
      }

      const latLng = new window.kakao.maps.LatLng(hospital.lat, hospital.lng);
      validPositions.push(latLng);

      const isNearest = highlightNearest && index === nearestMarkerIndex;
      const image = isNearest
        ? nearestImage
        : hospital.isOpenAt()
          ? openImage
          : closedImage;

      const marker = new window.kakao.maps.Marker({
        map: mapInstance,
        position: latLng,
        title: hospital.name,
        image,
        clickable: true,
        zIndex: isNearest ? 4 : 3,
      });

      const handleClick = () => {
        onSelectHospitalRef.current?.(hospital);
      };

      if (window.kakao?.maps?.event?.addListener) {
        window.kakao.maps.event.addListener(marker, 'click', handleClick);
      }

      created.push({ marker, handleClick });
    });

    // Ensure at least one loaded hospital marker is visible in the current viewport.
    if (
      validPositions.length > 0 &&
      typeof mapInstance.getBounds === 'function' &&
      typeof mapInstance.setBounds === 'function' &&
      typeof window.kakao?.maps?.LatLngBounds === 'function'
    ) {
      const currentBounds = mapInstance.getBounds();
      const hasVisibleMarker =
        currentBounds &&
        typeof currentBounds.contain === 'function' &&
        validPositions.some((pos) => currentBounds.contain(pos));

      if (!hasVisibleMarker) {
        const nextBounds = new window.kakao.maps.LatLngBounds();
        validPositions.forEach((pos) => nextBounds.extend(pos));
        mapInstance.setBounds(nextBounds);
      }
    }

    return () => {
      created.forEach(({ marker, handleClick }) => {
        if (window.kakao?.maps?.event?.removeListener) {
          window.kakao.maps.event.removeListener(marker, 'click', handleClick);
        }
        marker.setMap(null);
      });
    };
  }, [mapInstance, showMarkers, hospitals, highlightNearest, nearestMarkerIndex]);

  return (
    <div
      ref={hostRef}
      className={className}
      data-testid="kakao-map-canvas"
    />
  );
}

export default KakaoMapCanvas;
