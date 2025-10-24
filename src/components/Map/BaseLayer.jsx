import TileLayer from "ol/layer/Tile";
import OSM from "ol/source/OSM";

export const BaseLayer = () => new TileLayer({ source: new OSM() });
