import { useEffect, useRef } from "react";
import Map from "ol/Map";
import View from "ol/View";
import { defaults as defaultControls } from 'ol/control';
import { fromLonLat } from 'ol/proj';

export const useMap = ({ targetId, layers = [], center = [0, 0], zoom = 2 }) => {
  const mapRef = useRef(null);

  // Assume provided center is [lon, lat] in EPSG:4326 (degrees). OpenLayers View expects
  // coordinates in the map projection (default is Web Mercator / EPSG:3857).
  // Convert lon/lat to map projection using fromLonLat.
  const projectedCenter = Array.isArray(center) && center.length === 2
    ? fromLonLat(center)
    : center;

  useEffect(() => {
    mapRef.current = new Map({
      target: targetId,
      controls: defaultControls({ zoom: false, attribution: false, rotate: false }),
      layers,
      view: new View({ center: projectedCenter, zoom }),
    });

    return () => mapRef.current.setTarget(null); // cleanup
  }, [targetId, layers, projectedCenter, zoom]);

  return mapRef;
};
