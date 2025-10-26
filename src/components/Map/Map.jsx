import React, { useEffect, useState } from "react";
import { useMap } from "./useMap";
import { BaseLayer } from "./BaseLayer";

const MapComponent = ({ center = [0, 0], zoom = 2, onMapReady }) => {
    const [layers, setLayers] = useState([BaseLayer()]);
    const mapRef = useMap({ targetId: "map", layers, center, zoom });

    useEffect(() => {
        const t = setTimeout(() => {
            if (onMapReady && mapRef.current) onMapReady(mapRef.current);
        }, 0);
        return () => clearTimeout(t);
    }, []);

    return (
        <div style={{ position: 'relative' }}>
            <div id="map" style={{ width: "100%", height: "90vh" }}></div>
        </div>
    );
};

export default MapComponent;
