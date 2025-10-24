import 'ol/ol.css';
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import { TileWMS } from 'ol/source';

// Add a WMS layer from GeoServer
const wmsLayer = new TileLayer({
  source: new TileWMS({
    url: 'http://164.164.122.69:8080/geoserver/workpassbook/wms?service=WMS&version=1.1.0&request=GetMap&layers=workpassbook%3Aschool&bbox=83.54235076904297%2C21.60528564453125%2C85.3641128540039%2C22.5211181640625&width=768&height=386&srs=EPSG%3A4326&styles=&format=application/openlayers#toggle',
    params: {
      'LAYERS': 'topp:states',
      'TILED': true,
      'FORMAT': 'image/png',
    },
    serverType: 'geoserver',
    crossOrigin: 'anonymous',
  }),
});

const map = new Map({
  target: 'map',
  layers: [wmsLayer],
  view: new View({
    center: [0, 0],
    zoom: 2,
  }),
});
