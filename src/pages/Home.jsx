import React, { useRef, useState, useEffect } from "react";
import MapComponent from "../components/Map/Map";
import RightMenu from "../components/Map/RightMenu";
import MapActionMenu from '../components/Map/MapActionMenu';
import { fromLonLat } from 'ol/proj';
import { createVectorLayer } from '../components/Map/VectorLayerController';
import { createDrawController } from '../components/Map/drawController';
import { attachZoomController } from '../components/Map/ZoomController';
// import Toast from '../components/Toast';


const Home = () => {
    const mapInstanceRef = useRef(null);
    const odishaLayerRef = useRef(null);
    const zoomListenerRef = useRef(null)
    const drawControllerRef = useRef(null);
    // No WMS controller present
    const [initialZoom, setInitialZoom] = useState(8);
    const currentZoomRef = useRef(initialZoom);

    const handleMapReady = async (map) => {
        try {
            mapInstanceRef.current = map;

            // Initialize draw controller
            if (!drawControllerRef.current) {
                drawControllerRef.current = createDrawController(map);
            }

            // Attach zoom controller
            attachZoomController(map, currentZoomRef, zoomListenerRef);
        } catch (err) {
            console.error('Error in handleMapReady:', err);
        }
    };
    const loadOdishaGeoJSON = async () => {
        const map = mapInstanceRef.current;
        if (!map) return console.error('Map instance not available');
        try {
            // 1. Fetch and parse GeoJSON
            const response = await fetch('/data/odisha.geojson');
            if (!response.ok) throw new Error('Failed to fetch Odisha GeoJSON');
            const geojson = await response.json();

            // 2. Reuse or create vector layer
            let layer = odishaLayerRef.current;
            if (!layer) {
                layer = createVectorLayer(geojson);
                layer.set('id', 'odisha-geojson');
                map.addLayer(layer);
                odishaLayerRef.current = layer;
            }
            const source = layer.getSource();
            const extent = source.getExtent();
            const view = map.getView();
            const currentCenter = view.getCenter();
            const currentZoom = view.getZoom();
            const initialZoomValue = typeof initialZoom === 'number' ? initialZoom : 8;

            // 3. Helper: check if center is inside extent
            const isCenterInsideExtent = ([x, y], [minX, minY, maxX, maxY]) =>
                x >= minX && x <= maxX && y >= minY && y <= maxY;

            // 4. Debug info
            // console.log({
            //     currentCenter,
            //     currentZoom,
            //     odishaExtent: extent,
            //     initialZoomValue,
            // });

            // 5. Determine action
            let action;
            const insideExtent = isCenterInsideExtent(currentCenter, extent);

            if (insideExtent) {
                if (currentZoom < initialZoomValue) {
                    view.setZoom(initialZoomValue);
                    action = 'Inside extent: increased zoom to initialZoom';
                } else {
                    action = 'Inside extent: kept current zoom and center';
                }
            }
            else {
                // Center is outside Odisha → go to Bhubaneswar
                const bhubaneswar = fromLonLat([85.8245, 20.2961]);
                view.setCenter(bhubaneswar);
                view.setZoom(initialZoomValue);
                action = 'Center outside extent: moved to Bhubaneswar and reset zoom';
            }

            // console.log('Action:', action);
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
    };

    const clearDrawings = () => {
        if (!drawControllerRef.current) return;
        drawControllerRef.current.clearDrawn();
    };

    return (
        <div className="mt-5">
            <h1 className="text-3xl font-bold text-center text-blue-600">Map Page</h1>

            <div style={{ position: 'relative' }}>
                <MapComponent
                    center={[85.8245, 20.2961]}
                    zoom={12}
                    onMapReady={handleMapReady}
                />
                {/* <RightMenu actions={actions} /> */}
                <MapActionMenu
                    menuItems={[
                        {
                            id: 'draw',
                            label: 'Draw',
                            children: [
                                { id: 'point', label: 'Draw Point', action: () => startDraw('Point') },
                                { id: 'line', label: 'Draw Line', action: () => startDraw('LineString') },
                                { id: 'polygon', label: 'Draw Polygon', action: () => startDraw('Polygon') },
                                { id: 'stop-draw', label: 'Stop Drawing', action: stopDraw },
                                { id: 'clear-draw', label: 'Clear Drawings', action: clearDrawings },
                            ],
                        },
                        {
                            id: 'layers',
                            label: 'Odisha',
                            children: [
                                { id: 'loadOdisha', label: 'Load Odisha', action: loadOdishaGeoJSON },
                                { id: 'clearOdisha', label: 'Clear Odisha', action: clearOdisha },
                            ],
                        },
                        // {
                        //     id: 'wms',
                        //     label: 'WMS Layers',
                        //     // derive menu children from the imperative controller when available
                        //     children: (wmsControllerRef.current && typeof wmsControllerRef.current.getLayers === 'function'
                        //         ? wmsControllerRef.current.getLayers()
                        //         : initialWmsLayers
                        //     ).map((l) => ({
                        //         id: l.id,
                        //         label: `${l.title} ${l.visible ? '👁️' : '🔒'}`,
                        //         action: () => {
                        //             if (wmsControllerRef.current && typeof wmsControllerRef.current.toggleVisibility === 'function') {
                        //                 wmsControllerRef.current.toggleVisibility(l.id);
                        //             }
                        //         }
                        //     })),
                        // },
                    ]}
                    onChildClick={(item) => console.log('Child clicked:', item)}
                    // onDragStart={(item, ev) => console.log('Dragging:', item)}
                    position="right"
                // style={{ top: '80px' }}
                />
                {/* WMS manager removed */}
            </div>
        </div>
    );
}
export default Home;
