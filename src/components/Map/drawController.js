import Draw from 'ol/interaction/Draw';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import { Style, Fill, Stroke, Circle as CircleStyle } from 'ol/style';

export function createDrawController(map) {
  if (!map) throw new Error('Map instance required');

  const source = new VectorSource();
  const layer = new VectorLayer({
    source,
    style: new Style({
      fill: new Fill({ color: 'rgba(255, 255, 0, 0.2)' }),
      stroke: new Stroke({ color: '#ffcc33', width: 2 }),
      image: new CircleStyle({ radius: 6, fill: new Fill({ color: '#ffcc33' }) }),
    }),
  });

  map.addLayer(layer);

  let drawInteraction = null;

  function enableDraw(type = 'Point') {
    disableDraw();
    drawInteraction = new Draw({ source, type });
    map.addInteraction(drawInteraction);
  }

  function disableDraw() {
    if (drawInteraction) {
      map.removeInteraction(drawInteraction);
      drawInteraction = null;
    }
  }

  function clearDrawn() {
    source.clear();
  }

  function destroy() {
    disableDraw();
    if (map && layer) map.removeLayer(layer);
  }

  return {
    enableDraw,
    disableDraw,
    clearDrawn,
    layer,
    destroy,
  };
}
