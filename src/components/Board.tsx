import React, { useRef, useState, useEffect } from 'react';
import { GameState, IndustryType, MapLocation, PlayerColor } from '../types/game';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

interface BoardProps {
  state: GameState;
  selectedSlotId: string | null;
  selectedConnectionId: string | null;
  highlightedSlots?: string[];
  highlightedConnections?: string[];
  onSelectSlot: (locationId: string, slotId: string) => void;
  onSelectConnection: (connectionId: string) => void;
}

const PLAYER_COLORS_HEX: Record<PlayerColor, string> = {
  RED: '#dc2626',
  PURPLE: '#9333ea',
  YELLOW: '#eab308',
  TEAL: '#14b8a6'
};

const INDUSTRY_ICONS: Record<IndustryType, string> = {
  COAL_MINE: '⛏️',
  IRON_WORKS: '🔩',
  COTTON_MILL: '🧵',
  POTTERY: '🏺',
  BREWERY: '🍺',
  MANUFACTURED_GOODS: '📦'
};

export const Board: React.FC<BoardProps> = ({
  state,
  selectedSlotId,
  selectedConnectionId,
  highlightedSlots = [],
  highlightedConnections = [],
  onSelectSlot,
  onSelectConnection
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number>(1);
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Handle Mouse drag
  const handleMouseDown = (e: React.MouseEvent) => {
    // Only drag with primary mouse button if clicked on background
    if (e.button === 0) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Handle Touch drag & pinch
  const touchStartRef = useRef<{ x: number; y: number; dist?: number }>({ x: 0, y: 0 });

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      touchStartRef.current = {
        x: e.touches[0].clientX - position.x,
        y: e.touches[0].clientY - position.y
      };
    } else if (e.touches.length === 2) {
      setIsDragging(false);
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      touchStartRef.current.dist = Math.hypot(dx, dy);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 1 && isDragging) {
      setPosition({
        x: e.touches[0].clientX - touchStartRef.current.x,
        y: e.touches[0].clientY - touchStartRef.current.y
      });
    } else if (e.touches.length === 2 && touchStartRef.current.dist) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const newDist = Math.hypot(dx, dy);
      const factor = newDist / touchStartRef.current.dist;
      setScale((prev) => Math.max(0.6, Math.min(2.5, prev * (factor > 1 ? 1.02 : 0.98))));
      touchStartRef.current.dist = newDist;
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  // Handle Wheel Zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
    setScale((prev) => Math.max(0.6, Math.min(2.5, prev * zoomFactor)));
  };

  const resetView = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full bg-[#121316] overflow-hidden cursor-grab active:cursor-grabbing select-none"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onWheel={handleWheel}
    >
      {/* Zoom / Viewport Controls */}
      <div className="absolute top-4 right-4 z-20 flex flex-col gap-2 bg-zinc-900/80 backdrop-blur-md border border-zinc-800 p-1.5 rounded-xl shadow-2xl">
        <button
          onClick={() => setScale((s) => Math.min(2.5, s + 0.2))}
          className="p-2 text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-lg transition"
          title="Zoom In"
        >
          <ZoomIn size={18} />
        </button>
        <button
          onClick={() => setScale((s) => Math.max(0.6, s - 0.2))}
          className="p-2 text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-lg transition"
          title="Zoom Out"
        >
          <ZoomOut size={18} />
        </button>
        <button
          onClick={resetView}
          className="p-2 text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-lg transition"
          title="Reset View"
        >
          <RotateCcw size={18} />
        </button>
      </div>

      {/* SVG Canvas Map */}
      <div
        className="w-full h-full flex items-center justify-center transition-transform duration-75 origin-center"
        style={{
          transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`
        }}
      >
        <svg
          viewBox="0 0 1000 800"
          className="w-full max-w-[1200px] h-auto drop-shadow-2xl"
          style={{ maxHeight: '90vh' }}
        >
          <defs>
            {/* Map Background Pattern */}
            <radialGradient id="mapBg" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#252422" />
              <stop offset="100%" stopColor="#121110" />
            </radialGradient>

            {/* Canal Water Gradient */}
            <linearGradient id="canalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#0369a1" />
            </linearGradient>

            {/* Rail Steel Gradient */}
            <linearGradient id="railGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
          </defs>

          {/* Board Background */}
          <rect width="1000" height="800" rx="20" fill="url(#mapBg)" stroke="#3f3b33" strokeWidth="4" />

          {/* Decorative County Borders / Texture */}
          <ellipse cx="500" cy="400" rx="460" ry="360" fill="none" stroke="#2d2924" strokeWidth="2" strokeDasharray="6 6" />

          {/* CONNECTIONS (Canals and Rails) */}
          {state.connections.map((conn) => {
            const locFrom = state.locations[conn.from];
            const locTo = state.locations[conn.to];
            if (!locFrom || !locTo) return null;

            const isBuilt = Boolean(conn.ownerId);
            const ownerColor = conn.ownerId ? PLAYER_COLORS_HEX[state.players[conn.ownerId].color] : undefined;
            const isSelected = selectedConnectionId === conn.id;
            const isHighlighted = highlightedConnections.includes(conn.id);

            const isRailOnly = conn.allowedEra === 'RAIL_ONLY';
            const midX = (locFrom.x + locTo.x) / 2;
            const midY = (locFrom.y + locTo.y) / 2;

            return (
              <g
                key={conn.id}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectConnection(conn.id);
                }}
                className="cursor-pointer group"
              >
                {/* Thick clickable hit area */}
                <line
                  x1={locFrom.x}
                  y1={locFrom.y}
                  x2={locTo.x}
                  y2={locTo.y}
                  stroke="transparent"
                  strokeWidth="24"
                />

                {/* Base Route Line */}
                <line
                  x1={locFrom.x}
                  y1={locFrom.y}
                  x2={locTo.x}
                  y2={locTo.y}
                  stroke={
                    isBuilt
                      ? ownerColor
                      : isSelected
                      ? '#f59e0b'
                      : isHighlighted
                      ? '#38bdf8'
                      : isRailOnly
                      ? '#3f3f46'
                      : '#1e3a5f'
                  }
                  strokeWidth={isBuilt ? 7 : isSelected || isHighlighted ? 6 : 4}
                  strokeDasharray={isRailOnly && !isBuilt ? '4 4' : undefined}
                  className="transition-all duration-200"
                />

                {/* Rail Ties indicator if rail */}
                {(conn.builtEra === 'RAIL' || (isRailOnly && !isBuilt)) && (
                  <line
                    x1={locFrom.x}
                    y1={locFrom.y}
                    x2={locTo.x}
                    y2={locTo.y}
                    stroke="#e2e8f0"
                    strokeWidth="2"
                    strokeDasharray="2 8"
                  />
                )}

                {/* Connection center badge */}
                <circle
                  cx={midX}
                  cy={midY}
                  r={isBuilt ? 12 : isSelected || isHighlighted ? 10 : 8}
                  fill={isBuilt ? ownerColor : isSelected ? '#f59e0b' : '#27272a'}
                  stroke={isBuilt ? '#ffffff' : '#52525b'}
                  strokeWidth="2"
                  className="transition-transform group-hover:scale-125"
                />

                <text
                  x={midX}
                  y={midY + 4}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="9"
                  fontWeight="bold"
                  pointerEvents="none"
                >
                  {isBuilt ? (conn.builtEra === 'RAIL' ? '🚂' : '⛵') : isRailOnly ? '🚂' : '⛵'}
                </text>
              </g>
            );
          })}

          {/* LOCATIONS (Towns and Merchants) */}
          {Object.values(state.locations).map((loc) => {
            const isMerchant = loc.isMerchant;

            return (
              <g key={loc.id} className="select-none">
                {isMerchant ? (
                  // MERCHANT PORT
                  <g transform={`translate(${loc.x}, ${loc.y})`}>
                    <rect
                      x="-55"
                      y="-40"
                      width="110"
                      height="80"
                      rx="12"
                      fill="#1c1917"
                      stroke="#d97706"
                      strokeWidth="2"
                      className="drop-shadow-lg"
                    />
                    <text
                      x="0"
                      y="-22"
                      textAnchor="middle"
                      fill="#fbbf24"
                      fontSize="12"
                      fontWeight="bold"
                      className="tracking-wide"
                    >
                      {loc.name}
                    </text>
                    <text x="0" y="-8" textAnchor="middle" fill="#a1a1aa" fontSize="9">
                      Port Market
                    </text>

                    {/* Merchant Demands */}
                    <g transform="translate(0, 10)">
                      <text x="0" y="0" textAnchor="middle" fontSize="13">
                        {loc.merchantDemands?.map((d) => INDUSTRY_ICONS[d]).join(' ')}
                      </text>
                    </g>

                    {/* Merchant Beer barrel */}
                    {loc.hasMerchantBeer && (
                      <g transform="translate(36, -26)">
                        <circle cx="0" cy="0" r="10" fill="#f59e0b" stroke="#78350f" strokeWidth="1.5" />
                        <text x="0" y="3" textAnchor="middle" fontSize="10">
                          🍺
                        </text>
                      </g>
                    )}
                  </g>
                ) : (
                  // TOWN NODE
                  <g transform={`translate(${loc.x}, ${loc.y})`}>
                    {/* Town Backdrop Plate */}
                    <rect
                      x={-28 * Math.max(2, loc.slots.length)}
                      y="-45"
                      width={56 * Math.max(2, loc.slots.length)}
                      height="90"
                      rx="14"
                      fill="#18181b"
                      fillOpacity="0.85"
                      stroke="#44403c"
                      strokeWidth="1.5"
                    />

                    {/* Town Name */}
                    <text
                      x="0"
                      y="-26"
                      textAnchor="middle"
                      fill="#f4f4f5"
                      fontSize="13"
                      fontWeight="bold"
                      className="drop-shadow"
                    >
                      {loc.name}
                    </text>

                    {/* Industry Slots in this town */}
                    <g transform={`translate(${(-loc.slots.length * 44) / 2 + 22}, 10)`}>
                      {loc.slots.map((slot, index) => {
                        const tile = slot.tile;
                        const isSelected = selectedSlotId === slot.id;
                        const isHighlighted = highlightedSlots.includes(slot.id);
                        const slotX = index * 44;

                        return (
                          <g
                            key={slot.id}
                            transform={`translate(${slotX}, 0)`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectSlot(loc.id, slot.id);
                            }}
                            className="cursor-pointer group"
                          >
                            {/* Slot Frame */}
                            <rect
                              x="-18"
                              y="-18"
                              width="36"
                              height="36"
                              rx="7"
                              fill={
                                tile
                                  ? PLAYER_COLORS_HEX[state.players[tile.ownerId].color]
                                  : isSelected
                                  ? '#d97706'
                                  : isHighlighted
                                  ? '#0284c7'
                                  : '#27272a'
                              }
                              stroke={
                                isSelected
                                  ? '#fbbf24'
                                  : isHighlighted
                                  ? '#38bdf8'
                                  : tile?.flipped
                                  ? '#ffffff'
                                  : '#52525b'
                              }
                              strokeWidth={isSelected || isHighlighted ? '2.5' : '1.5'}
                              className="transition-all duration-150 group-hover:scale-110"
                            />

                            {tile ? (
                              // Placed Tile Content
                              <g pointerEvents="none">
                                <text x="0" y="3" textAnchor="middle" fontSize="14">
                                  {INDUSTRY_ICONS[tile.type]}
                                </text>

                                {/* Level Badge */}
                                <rect
                                  x="-16"
                                  y="-16"
                                  width="12"
                                  height="10"
                                  rx="2"
                                  fill="#09090b"
                                  fillOpacity="0.85"
                                />
                                <text
                                  x="-10"
                                  y="-8"
                                  textAnchor="middle"
                                  fill="#e4e4e7"
                                  fontSize="8"
                                  fontWeight="bold"
                                >
                                  L{tile.level}
                                </text>

                                {/* Resources Cubes / Barrels on Tile */}
                                {tile.resources > 0 && !tile.flipped && (
                                  <g transform="translate(10, 10)">
                                    <circle
                                      cx="0"
                                      cy="0"
                                      r="7"
                                      fill={
                                        tile.type === 'COAL_MINE'
                                          ? '#18181b'
                                          : tile.type === 'IRON_WORKS'
                                          ? '#ea580c'
                                          : '#f59e0b'
                                      }
                                      stroke="#ffffff"
                                      strokeWidth="1"
                                    />
                                    <text
                                      x="0"
                                      y="3"
                                      textAnchor="middle"
                                      fill="#ffffff"
                                      fontSize="8"
                                      fontWeight="bold"
                                    >
                                      {tile.resources}
                                    </text>
                                  </g>
                                )}

                                {/* Flipped Badge */}
                                {tile.flipped && (
                                  <g transform="translate(10, -10)">
                                    <circle cx="0" cy="0" r="5" fill="#22c55e" stroke="#ffffff" strokeWidth="1" />
                                  </g>
                                )}
                              </g>
                            ) : (
                              // Empty Slot Allowed Icons
                              <g pointerEvents="none">
                                <text x="0" y="4" textAnchor="middle" fontSize="11" opacity="0.75">
                                  {slot.allowedTypes.map((t) => INDUSTRY_ICONS[t]).join('')}
                                </text>
                              </g>
                            )}
                          </g>
                        );
                      })}
                    </g>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
