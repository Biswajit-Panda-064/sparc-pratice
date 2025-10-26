
// attachZoomController(map, currentZoomRef, zoomListenerRef)
// - map: React ref or OL Map instance (mapRef.current expected)
// - currentZoomRef: React ref used to store latest zoom without causing rerenders
// - zoomListenerRef: optional React ref to hold the { view, handler } so caller can inspect/unbind
export const attachZoomController = (map, currentZoomRef, zoomListenerRef) => {
	const m = map && map.current ? map.current : map;
	if (!m || !m.getView) return () => {};

	const view = m.getView();
	if (!view) return () => {};

	const handler = () => {
		try {
			const z = view.getZoom();
			if (typeof z === 'number' && currentZoomRef) currentZoomRef.current = z;
		} catch (e) {
			// ignore
		}
	};

	// attach
	view.on('change:resolution', handler);

	if (zoomListenerRef) zoomListenerRef.current = { view, handler };

	// return detach function
	return () => {
		try {
			view.un('change:resolution', handler);
		} catch (e) {}
		if (zoomListenerRef) zoomListenerRef.current = null;
	};
};

export default attachZoomController;
