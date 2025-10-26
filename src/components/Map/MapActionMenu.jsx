import React, { useState, useRef, useEffect } from 'react';
const MapActionMenu = ({
	menuItems = [],
	onChildClick = () => {},
	position = 'right',
	style = {},
	initialPosition = { top: 20, right: 20 },
}) => {
	// open state for parent groups
	const [openMap, setOpenMap] = useState(() => ({}));
	// panel dragging state
	const panelRef = useRef(null);
	const headerRef = useRef(null);
	const draggingRef = useRef(false);
	const offsetRef = useRef({ x: 0, y: 0 });
	const [positionStyle, setPositionStyle] = useState(() => ({
		top: `${initialPosition.top}px`,
		right: `${initialPosition.right}px`,
	}));
	const mouseMoveRef = useRef(null);
	const mouseUpRef = useRef(null);

	useEffect(() => {
		// initialize or merge open state. Preserve previously opened parents so
		// the panel doesn't collapse when `menuItems` identity/labels change.
		setOpenMap((prev) => {
			const next = { ...prev };
			menuItems.forEach((m) => {
				if (!(m.id in next)) next[m.id] = false;
			});
			return next;
		});
	}, [menuItems]);
	// Mouse handlers for panel drag: attach listeners on header mousedown and remove on mouseup
	useEffect(() => {
		return () => {
			// cleanup any lingering listeners
			if (mouseMoveRef.current) window.removeEventListener('mousemove', mouseMoveRef.current);
			if (mouseUpRef.current) window.removeEventListener('mouseup', mouseUpRef.current);
		};
	}, []);

	const toggleParent = (id) => {
		setOpenMap((prev) => ({ ...prev, [id]: !prev[id] }));
	};

	const handlePanelMouseDown = (ev) => {
	// Start dragging only when the header is pressed. Handler is attached to header.
	if (!panelRef.current) return;
	ev.preventDefault();
	draggingRef.current = true;
	const rect = panelRef.current.getBoundingClientRect();
	offsetRef.current = { x: ev.clientX - rect.left, y: ev.clientY - rect.top };
	panelRef.current.style.cursor = 'grabbing';

	// attach move/up handlers
		const onMouseMove = (e) => {
			if (!draggingRef.current) return;
			const x = e.clientX - offsetRef.current.x;
			const y = e.clientY - offsetRef.current.y;
			setPositionStyle({ left: `${x}px`, top: `${y}px` });
		};
		const onMouseUp = () => {
			draggingRef.current = false;
			if (panelRef.current) panelRef.current.style.cursor = 'grab';
	if (mouseMoveRef.current) window.removeEventListener('mousemove', mouseMoveRef.current);
	if (mouseUpRef.current) window.removeEventListener('mouseup', mouseUpRef.current);
	mouseMoveRef.current = null;
			mouseUpRef.current = null;
		};
		mouseMoveRef.current = onMouseMove;
	mouseUpRef.current = onMouseUp;
	window.addEventListener('mousemove', onMouseMove);
	window.addEventListener('mouseup', onMouseUp);
	};

	const handleChildClick = (child) => {
		try {
			if (typeof child.action === 'function') child.action();
		} catch (e) {
			console.error('Error executing child action', e);
		}
		onChildClick(child);
	};

//   const handleDragStart = (child, ev) => {
//     // set transfer data so drop target can parse it
//     const payload = { id: child.id, label: child.label };
//     try {
//       ev.dataTransfer.setData('application/json', JSON.stringify(payload));
//     } catch (e) {
//       // some browsers block setting json mime; fallback to text
//       ev.dataTransfer.setData('text/plain', JSON.stringify(payload));
//     }
//     // set drag image to default or a small element
//     if (ev.dataTransfer.setDragImage && panelRef.current) {
//       // optional: use the child element as drag image
//       // ev.dataTransfer.setDragImage(ev.target, 10, 10);
//     }
//     onDragStart(child, ev);
//   };

	// compute initial position style
//   const defaultPosition = {
//     position: 'absolute',
//     top: style.top || '10px',
//     [position]: style[position] || '20px',
//     zIndex: 9999,
//   };
	return (
		<div
			ref={panelRef}
			className="absolute text-sm bg-white rounded-lg shadow-lg select-none w-30"
			style={{ zIndex: 9999, ...positionStyle }}
		>
			<div ref={headerRef} onMouseDown={handlePanelMouseDown} className="flex items-center justify-between px-3 py-2 border-b cursor-grab">
				<div className="font-bold">Actions</div>
			</div>

			<div className="p-2">
				{menuItems.map((parent) => (
					<div key={parent.id} className="mb-2">
						<button
			  type="button"
			  onClick={() => toggleParent(parent.id)}
			  className="w-full px-3 py-2 font-semibold text-left rounded-md hover:bg-gray-100"
						>
							<div className="flex items-center justify-between">
								<span>{parent.label}</span>
								<span className="text-xs text-gray-400">{openMap[parent.id] ? '-' : '+'}</span>
							</div>
						</button>
						<div
							className={`overflow-hidden transition-all duration-300 ${
								openMap[parent.id] ? 'max-h-60 mt-2' : 'max-h-0'
							}`}
						>
							<div className="pl-4 overflow-y-auto max-h-56">
								{parent.children &&
									parent.children.map((child) => (
										<div key={child.id} className="my-1">
											<button
												// draggable
												// onDragStart={(ev) => handleDragStart(child, ev)}
						// onDragEnd={() => {}}
						onClick={() => handleChildClick(child)}
						className="w-full px-2 py-1 text-sm text-left rounded-md hover:bg-gray-50"
											>
												{child.label}
											</button>
										</div>
									))}
							</div>
						</div>
					</div>
				))}
			</div>
		</div>
	);
};

export default MapActionMenu;
