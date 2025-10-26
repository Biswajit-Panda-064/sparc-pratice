import React, { useEffect, useRef, useState } from 'react';
import 'ol/ol.css';
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import TileWMS from 'ol/source/TileWMS';
import OSM from 'ol/source/OSM';
import { fromLonLat } from 'ol/proj';

const WMSMap = () => {
    const mapRef = useRef(null);
    const [visibleLayers, setVisibleLayers] = useState(['wms1', 'wms2', 'wms3']); // Track which layers are visible
    const wmsLayer1Ref = useRef(null);
    const wmsLayer2Ref = useRef(null);
    const wmsLayer3Ref = useRef(null);

    const toggleLayer = (layerKey) => {
        const map = mapRef.current;
        if (!map) return;

        const layerRefs = { wms1: wmsLayer1Ref, wms2: wmsLayer2Ref, wms3: wmsLayer3Ref };
        const layer = layerRefs[layerKey].current;
        if (!layer) return;

        if (visibleLayers.includes(layerKey)) {
            // Remove layer
            map.removeLayer(layer);
            setVisibleLayers(prev => prev.filter(l => l !== layerKey));
        } else {
            // Add layer
            map.addLayer(layer);
            setVisibleLayers(prev => [...prev, layerKey]);
        }
    };

    useEffect(() => {
        // Base OpenStreetMap layer
        const baseLayer = new TileLayer({
            source: new OSM(),
        });

        // Create multiple WMS layers for different URLs and parameters
        const wmsLayer1 = new TileLayer({
            source: new TileWMS({
                url: 'http://164.164.122.69:8080/geoserver/workpassbook/wms',
                params: {
                    LAYERS: 'workpassbook:district_m',
                    FORMAT: 'image/png',  // Changed from 'application/openlayers' to standard tiled image format
                    TRANSPARENT: true,    // Uncommented for transparency
                    VERSION: '1.1.0',
                },
                serverType: 'geoserver',
                crossOrigin: 'anonymous',
            }),
            opacity: 0.8,
        });
        wmsLayer1Ref.current = wmsLayer1;

        const wmsLayer2 = new TileLayer({
            source: new TileWMS({
                url: 'http://164.164.122.69:8080/geoserver/workpassbook/wms',
                params: {
                    LAYERS: 'workpassbook:tahasil_m',
                    FORMAT: 'image/png',
                    TRANSPARENT: true,
                    VERSION: '1.1.0',
                },
                serverType: 'geoserver',
                crossOrigin: 'anonymous',
            }),
            opacity: 0.8,
        });
        wmsLayer2Ref.current = wmsLayer2;

        const wmsLayer3 = new TileLayer({
            source: new TileWMS({
                url: 'http://164.164.122.69:8080/geoserver/workpassbook/wms',
                params: {
                    LAYERS: 'workpassbook:village_m',
                    FORMAT: 'image/png',
                    TRANSPARENT: true,
                    VERSION: '1.1.0',
                },
                serverType: 'geoserver',
                crossOrigin: 'anonymous',
            }),
            opacity: 0.8,
        });
        wmsLayer3Ref.current = wmsLayer3;

        // Initialize map with base layer
        const map = new Map({
            target: mapRef.current,
            layers: [baseLayer],
            view: new View({
                center: fromLonLat([84.45, 22.06]), // center of your bbox
                zoom: 8, // adjust as needed
            }),
        });
        mapRef.current = map;

        // Add initial visible layers
        if (visibleLayers.includes('wms1')) map.addLayer(wmsLayer1);
        if (visibleLayers.includes('wms2')) map.addLayer(wmsLayer2);
        if (visibleLayers.includes('wms3')) map.addLayer(wmsLayer3);

        return () => map.setTarget(null); // cleanup
    }, []);

    return (
        <div className='relative'>
            <div className='absolute top-0 left-0 right-0 z-10 max-w-sm p-2 bg-white rounded-md'>
                <div className="w-full p-2 border border-gray-300 ml-2">
                    <h3 className="text-lg font-bold mb-2">Layer Controls</h3>
                    <div>
                        <button 
                            onClick={() => toggleLayer('wms1')} 
                            className="block w-full mb-2 p-2 bg-blue-500 text-white rounded hover:bg-blue-600">
                            {visibleLayers.includes('wms1') ? 'Remove' : 'Add'} District Layer
                        </button>
                        <button 
                            onClick={() => toggleLayer('wms2')} 
                            className="block w-full mb-2 p-2 bg-blue-500 text-white rounded hover:bg-blue-600">
                            {visibleLayers.includes('wms2') ? 'Remove' : 'Add'} Tahasil Layer
                        </button>
                        <button 
                            onClick={() => toggleLayer('wms3')} 
                            className="block w-full mb-2 p-2 bg-blue-500 text-white rounded hover:bg-blue-600">
                            {visibleLayers.includes('wms3') ? 'Remove' : 'Add'} Village Layer
                        </button>
                    </div>
                </div>
            </div>
            <div className='flex justify-center items-center h-screen p-2'>
                <div
                    ref={mapRef}
                    style={{ width: '100%', height: '99vh', border: '1px solid #ccc' }}
                />
            </div>
        </div>
    );
};

export default WMSMap;
