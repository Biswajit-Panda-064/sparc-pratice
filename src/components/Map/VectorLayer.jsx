import VectorLayer from "ol/layer/Vector";
import VectorSource from "ol/source/Vector";
import GeoJSON from "ol/format/GeoJSON";
import { Style, Fill, Stroke, Circle as CircleStyle } from "ol/style";

export const createVectorLayer = (geojsonData) => {
  const vectorSource = new VectorSource({
    features: new GeoJSON().readFeatures(geojsonData, {
      featureProjection: "EPSG:3857",
    }),
  });

  const vectorLayer = new VectorLayer({
    source: vectorSource,
    style: (feature) => {
      const geomType = feature.getGeometry().getType();
      switch (geomType) {
        case "Point":
          return new Style({
            image: new CircleStyle({
              radius: 6,
              fill: new Fill({ color: "#ff5722" }),
              stroke: new Stroke({ color: "#fff", width: 2 }),
            }),
          });
        case "LineString":
          return new Style({
            stroke: new Stroke({ color: "#2196f3", width: 3 }),
          });
        case "Polygon":
          return new Style({
            stroke: new Stroke({ color: "#4caf50", width: 2 }),
            fill: new Fill({ color: "rgba(76, 175, 80, 0.2)" }),
          });
        default:
          return null;
      }
    },
  });

  return vectorLayer;
};
