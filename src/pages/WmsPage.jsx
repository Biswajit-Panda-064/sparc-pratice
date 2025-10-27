import React, { useEffect, useRef, useState } from 'react';
import 'ol/ol.css';
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import TileWMS from 'ol/source/TileWMS';
import OSM from 'ol/source/OSM';
import { fromLonLat } from 'ol/proj';

const WMS_LAYERS = [
  { id: 'district', title: 'District', layer: 'workpassbook:district_m', type: 'polygon', visible: false },
  { id: 'tahasil', title: 'Tahasil', layer: 'workpassbook:tahasil_m', type: 'polygon', visible: false },
  { id: 'village', title: 'Village', layer: 'workpassbook:village_m', type: 'polygon', visible: false },
  { id: 'road', title: 'Hemgiri Road', layer: 'workpassbook:hemgiri_road', type: 'line', visible: false },
  { id: 'drain', title: 'Drain', layer: 'workpassbook:drain', type: 'line', visible: false },
  { id: 'canal', title: 'Canal', layer: 'workpassbook:canal', type: 'line', visible: false },
  { id: 'school', title: 'School', layer: 'workpassbook:school', type: 'point', visible: false },
  { id: 'college', title: 'College', layer: 'workpassbook:college', type: 'point', visible: false },
  { id: 'health', title: 'Health', layer: 'workpassbook:health', type: 'point', visible: false },
  { id: 'bus_stop', title: 'Bus Stop', layer: 'workpassbook:bus_stop', type: 'point', visible: false },
];

const WMS_URL = 'http://164.164.122.69:8080/geoserver/workpassbook/wms';
const TYPE_BAND = { polygon: 100, line: 200, point: 300 };

export default function WmsPage() {
  const mapRef = useRef(null);
  const [featureInfo, setFeatureInfo] = useState(null);
  const [popupPos, setPopupPos] = useState(null);
  const [visibleLayers, setVisibleLayers] = useState([]);
  const layerRefs = useRef({});
  const layerMetaRef = useRef({});

  const toggleLayer = (id) => {
    const map = mapRef.current;
    if (!map) return;
    const layer = layerRefs.current[id];
    if (!layer) return;

    if (visibleLayers.includes(id)) {
      try { layer.setVisible(false); } catch (e) {}
      try { map.removeLayer(layer); } catch (e) {}
      setVisibleLayers(prev => prev.filter(l => l !== id));
    } else {
      try { layer.setVisible(true); } catch (e) {}
      try {
        const meta = layerMetaRef.current[id] || {};
        const type = meta.type || 'point';
        const bandBase = TYPE_BAND[type] || 0;
        const existing = map.getLayers().getArray();
        const countInBand = existing.reduce((acc, ol) => {
          const key = Object.keys(layerRefs.current).find(k => layerRefs.current[k] === ol);
          if (!key) return acc;
          const t = layerMetaRef.current[key] && layerMetaRef.current[key].type;
          return acc + (t === type ? 1 : 0);
        }, 0);
        layer.setZIndex(bandBase + countInBand);
      } catch (e) {}
      try { map.addLayer(layer); } catch (e) {}
      setVisibleLayers(prev => [...prev, id]);
    }
  };

  useEffect(() => {
    const baseLayer = new TileLayer({ source: new OSM() });
    try { baseLayer.setZIndex(0); } catch (e) {}

    const sortedLayers = [...WMS_LAYERS].sort((a, b) => {
      const order = { polygon: 1, line: 2, point: 3 };
      return order[a.type] - order[b.type];
    });

    const typeCounters = { polygon: 0, line: 0, point: 0 };
    for (const layerDef of sortedLayers) {
      const layer = new TileLayer({
        source: new TileWMS({ url: WMS_URL, params: { LAYERS: layerDef.layer, FORMAT: 'image/png', TRANSPARENT: true, VERSION: '1.1.1' }, serverType: 'geoserver', crossOrigin: 'anonymous' }),
        opacity: 0.8,
        visible: layerDef.visible,
      });
      const bandBase = TYPE_BAND[layerDef.type] || 0;
      const idx = typeCounters[layerDef.type] || 0;
      try { layer.setZIndex(bandBase + idx); } catch (e) {}
      typeCounters[layerDef.type] = idx + 1;
      layerRefs.current[layerDef.id] = layer;
      layerMetaRef.current[layerDef.id] = { type: layerDef.type };
    }

    const map = new Map({ target: mapRef.current, layers: [baseLayer], view: new View({ center: fromLonLat([85.8245, 20.2961]), zoom: 8 }) });
    mapRef.current = map;

    const handleClick = async (evt) => {
      const view = map.getView();
      const viewResolution = view.getResolution();
      const projection = view.getProjection();
      const mapLayers = map.getLayers().getArray();
      const candidateDefs = sortedLayers.filter(ld => {
        const ol = layerRefs.current[ld.id];
        return !!ol && mapLayers.includes(ol) && !!ol.getVisible();
      });

      const collected = [];
      for (const layerDef of candidateDefs.slice().reverse()) {
        const src = layerRefs.current[layerDef.id] && layerRefs.current[layerDef.id].getSource();
        if (!src || typeof src.getFeatureInfoUrl !== 'function') continue;
        const url = src.getFeatureInfoUrl(evt.coordinate, viewResolution, projection && projection.getCode ? projection.getCode() : projection, { INFO_FORMAT: 'application/json', FEATURE_COUNT: 10 });
        if (!url) continue;
        try {
          const res = await fetch(url);
          if (!res.ok) continue;
          const data = await res.json();
          if (data && data.features && data.features.length) {
            for (const f of data.features) collected.push({ layer: layerDef.title, properties: f.properties || {} });
          }
        } catch (e) {}
      }

      if (collected.length > 0) {
        const pixel = map.getPixelFromCoordinate(evt.coordinate);
        setPopupPos({ left: pixel[0], top: pixel[1] });
        setFeatureInfo({ features: collected });
      } else {
        setFeatureInfo(null);
        setPopupPos(null);
      }
    };

    map.on('singleclick', handleClick);
    const hideOnMove = () => { setFeatureInfo(null); setPopupPos(null); };
    map.on('movestart', hideOnMove);

    return () => {
      try { map.un('singleclick', handleClick); } catch (e) {}
      try { map.un('movestart', hideOnMove); } catch (e) {}
      try { map.setTarget(null); } catch (e) {}
    };
  }, []);

  return (
    <div className="relative">
      <div className="absolute z-10 p-3 bg-white rounded-lg shadow top-2 left-2 w-72">
        <h3 className="mb-2 font-semibold text-center">WMS Layers</h3>
        {WMS_LAYERS.map(layer => (
          <button key={layer.id} onClick={() => toggleLayer(layer.id)} className={`block w-full text-left px-3 py-1 mb-1 rounded ${visibleLayers.includes(layer.id) ? 'bg-blue-600 text-white' : 'bg-gray-200 text-black'}`}>
            {visibleLayers.includes(layer.id) ? '✅' : '❌'} {layer.title}
          </button>
        ))}
      </div>

      <div ref={mapRef} style={{ width: '100%', height: '100vh', border: '1px solid #ccc' }} />

      {featureInfo && popupPos && (
        <div className="absolute z-50 p-2 text-xs bg-white border border-gray-400 rounded shadow-lg" style={{ minWidth: '280px', pointerEvents: 'auto', left: popupPos.left, top: popupPos.top, transform: 'translate(-50%, -110%)' }}>
          <div className="flex items-start justify-between gap-2">
            <strong>Feature Info</strong>
            <button className="ml-2 text-gray-600 hover:text-gray-900" onClick={() => { setFeatureInfo(null); setPopupPos(null); }} aria-label="Close feature info">×</button>
          </div>
          <div className="mt-2 overflow-auto text-left max-h-56">
            {featureInfo.features && featureInfo.features.length > 0 ? (() => {
              const features = featureInfo.features;
              const keys = Array.from(new Set(features.flatMap(f => Object.keys(f.properties || {}))));
              return (
                <table className="w-full text-xs table-auto">
                  <thead>
                    <tr>
                      <th className="pr-2 font-medium text-left">#</th>
                      <th className="pr-2 font-medium text-left">Layer</th>
                      {keys.map(k => <th key={k} className="pr-2 font-medium text-left">{k}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {features.map((f, i) => (
                      <tr key={i} className="align-top border-b">
                        <td className="pr-2 align-top">{i + 1}</td>
                        <td className="pr-2 align-top">{f.layer}</td>
                        {keys.map(k => (
                          <td key={k} className="align-top">{typeof (f.properties || {})[k] === 'object' ? JSON.stringify((f.properties || {})[k]) : String((f.properties || {})[k] ?? '')}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              );
            })() : <div className="text-xs text-gray-600">No feature properties</div>}
          </div>
        </div>
      )}
    </div>
  );
}
