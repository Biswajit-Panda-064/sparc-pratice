import React, { useRef, useState, useEffect } from "react";
import MapComponent from "../components/Map/Map";
import RightMenu from "../components/Map/RightMenu";
import { fromLonLat } from 'ol/proj';
import { createVectorLayer } from '../components/Map/VectorLayer';
import { createDrawController } from '../components/Map/drawController';
import Toast from '../components/Toast';

const Home = () => {
    const mapInstanceRef = useRef(null);
    const odishaLayerRef = useRef(null);
    const zoomListenerRef = useRef(null);
    const drawControllerRef = useRef(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [initialZoom, setInitialZoom] = useState(8);
    // Use a ref for high-frequency zoom updates to avoid re-rendering on every wheel event
    const currentZoomRef = useRef(initialZoom);
    const [toastMessage, setToastMessage] = useState('');

    const adjustZoomToExtent = (map, extent) => {
        if (!map || !extent) return;
        const view = map.getView();
        const userZoomBeforeFit = (() => {
            const z = view.getZoom();
            if (typeof z === 'number') return z;
            if (typeof currentZoomRef.current === 'number') return currentZoomRef.current;
            return initialZoom;
        })();

        // Fit with no animation to compute the fitted zoom (we'll decide which zoom to keep next)
        view.fit(extent, { padding: [50, 50, 50, 50], duration: 0 });

        try {
            const zoomToSet = userZoomBeforeFit < initialZoom ? initialZoom : userZoomBeforeFit;
            view.setZoom(zoomToSet);
        } catch (e) {
            console.error('Failed to adjust zoom after fitting extent:', e);
        }
    };

    const showToast = (msg, ms = 2500) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(''), ms);
    };

    const handleMapReady = (map) => {
        mapInstanceRef.current = map;
        if (!drawControllerRef.current) drawControllerRef.current = createDrawController(map);
        try {
            const view = map.getView();
            if (zoomListenerRef.current && zoomListenerRef.current.view && zoomListenerRef.current.handler) {
                // attempt to unbind safely
                if (zoomListenerRef.current.view.un) {
                    zoomListenerRef.current.view.un('change:resolution', zoomListenerRef.current.handler);
                }
            }

            const onResChange = () => {
                const current = view.getZoom();
                if (typeof current !== 'number') return;    
                currentZoomRef.current = current;
            };
            view.on('change:resolution', onResChange);
            zoomListenerRef.current = { view, handler: onResChange };
        } catch (e) {
            console.error('Failed to attach zoom listener:', e);
        }
    };

    const loadOdishaGeoJSON = async () => {
        const map = mapInstanceRef.current;
        if (!map) return;

        try {
            const res = await fetch('/data/odisha.geojson');
            if (!res.ok) throw new Error('Network response not ok');
            const geojson = await res.json();
            // If already loaded, just fit to it (using helper that also updates initialZoom as needed)
            if (odishaLayerRef.current) {
                const source = odishaLayerRef.current.getSource();
                const extent = source.getExtent();
                if (extent) adjustZoomToExtent(map, extent);
                return;
            }

            const layer = createVectorLayer(geojson);
            layer.set('id', 'odisha-geojson');
            odishaLayerRef.current = layer;
            map.addLayer(layer);

            // fit view to layer extent (use helper to update initialZoom as required)
            const source = layer.getSource();
            const extent = source.getExtent();
            if (extent) {
                adjustZoomToExtent(map, extent);
            }
        } catch (err) {
            console.error('Failed to load Odisha GeoJSON:', err);
        }
    };

    const clearOdisha = () => {
        const map = mapInstanceRef.current;
        if (!map || !odishaLayerRef.current) return;
        map.removeLayer(odishaLayerRef.current);
        odishaLayerRef.current = null;
    };

    const startDraw = (type) => {
        if (!drawControllerRef.current) return;
        drawControllerRef.current.enableDraw(type);
    };

    const stopDraw = () => {
        if (!drawControllerRef.current) return;
        drawControllerRef.current.disableDraw();
        setIsDrawing(false);
        showToast('Drawing disabled');
    };

    const clearDrawings = () => {
        if (!drawControllerRef.current) return;
        drawControllerRef.current.clearDrawn();
        showToast('Drawings cleared');
    };

    const actions = [
        { id: 'load-odisha', label: 'Load Odisha', onClick: loadOdishaGeoJSON },
        { id: 'clear-odisha', label: 'Clear Odisha', onClick: clearOdisha, disabled: false },
        { id: 'draw-point', label: 'Draw Point', onClick: () => startDraw('Point'), disabled: isDrawing },
        { id: 'draw-line', label: 'Draw Line', onClick: () => startDraw('LineString'), disabled: isDrawing },
        { id: 'draw-polygon', label: 'Draw Polygon', onClick: () => startDraw('Polygon'), disabled: isDrawing },
        // { id: 'stop-draw', label: 'Stop Drawing', onClick: stopDraw, disabled: !isDrawing },
        // { id: 'clear-draw', label: 'Clear Drawings', onClick: clearDrawings, disabled: false },
    ];

    return (
        <div className="mt-5">
            <h1 className="text-center text-3xl font-bold text-blue-600">Map Page</h1>

            <div style={{ position: 'relative' }}>
                <MapComponent
                    geojsonUrl=""
                    center={[85.8245, 20.2961]}
                    zoom={12}
                    onMapReady={handleMapReady}
                />

                <RightMenu actions={actions} />
                <Toast message={toastMessage} />
            </div>
        </div>
    );
}
export default Home;
