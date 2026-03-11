import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, FeatureGroup, useMap, Marker, Popup, Tooltip } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import '@geoman-io/leaflet-geoman-free';
import '@geoman-io/leaflet-geoman-free/dist/leaflet-geoman.css';
import { Map as MapIcon } from 'lucide-react';

// Fix for default marker icon - wrapped safely
try {
    // @ts-ignore
    delete L.Icon.Default.prototype._getIconUrl;
    L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    });
} catch (e) {
    console.warn("Leaflet icon fix failed", e);
}

// Custom icon for user location
const userIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

// ... imports

interface LocationMapProps {
    initialSafeZone?: any;
    onZoneChange?: (zone: any) => void;
    readOnly?: boolean;
    userLocation?: [number, number];
    height?: string;
    className?: string;
    zoneLabel?: string;
    existingCompanies?: any[];
    markers?: Array<{
        position: [number, number];
        tooltip?: string;
        popup?: React.ReactNode;
        label?: string;
    }>;
    lockOnSafeZone?: boolean;
}

// ... GeomanControls ...

const GeomanControls: React.FC<{ onZoneChange?: (zone: any) => void, initialSafeZone: any, readOnly?: boolean, zoneLabel?: string }> = ({ onZoneChange, initialSafeZone, readOnly, zoneLabel }) => {
    const map = useMap();
    const [layer, setLayer] = useState<L.Layer | null>(null);
    const layerRef = React.useRef<L.Layer | null>(null);
    const isInternalUpdate = React.useRef(false);

    // Update label when it changes
    useEffect(() => {
        if (layer && zoneLabel) {
            const l = layer as L.Polygon;
            if (l.bindTooltip) {
                l.unbindTooltip();
                l.bindTooltip(zoneLabel, { permanent: true, direction: 'center', className: 'bg-white px-2 py-1 rounded shadow text-xs font-bold' });
            }
        }
    }, [zoneLabel, layer]);

    // Setup Geoman controls
    useEffect(() => {
        if (!readOnly) {
            // @ts-ignore
            if (map.pm) {
                // @ts-ignore
                map.pm.addControls({
                    position: 'topleft',
                    drawCircle: false,
                    drawCircleMarker: false,
                    drawMarker: false,
                    drawPolyline: false,
                    drawRectangle: true,
                    drawPolygon: true,
                    drawText: false,
                    editMode: true,
                    dragMode: true,
                    cutPolygon: false,
                    removalMode: true
                });

                const handleCreate = (e: any) => {
                    isInternalUpdate.current = true;
                    if (layerRef.current) map.removeLayer(layerRef.current);

                    const shape = e.layer;
                    layerRef.current = shape;
                    setLayer(shape);
                    const geoJson = (shape as any).toGeoJSON();
                    if (onZoneChange) onZoneChange(geoJson.geometry);

                    // Add listeners to the new shape
                    shape.on('pm:edit', (e: any) => {
                        isInternalUpdate.current = true;
                        const updatedGeoJson = (e.layer as any).toGeoJSON();
                        if (onZoneChange) onZoneChange(updatedGeoJson.geometry);
                    });
                    shape.on('pm:dragend', (e: any) => {
                        isInternalUpdate.current = true;
                        const updatedGeoJson = (e.layer as any).toGeoJSON();
                        if (onZoneChange) onZoneChange(updatedGeoJson.geometry);
                    });
                };

                const handleRemove = () => {
                    isInternalUpdate.current = true;
                    layerRef.current = null;
                    setLayer(null);
                    if (onZoneChange) onZoneChange(null);
                };

                map.on('pm:create', handleCreate);
                map.on('pm:remove', handleRemove);

                return () => {
                    map.off('pm:create', handleCreate);
                    map.off('pm:remove', handleRemove);
                    // @ts-ignore
                    if (map.pm) {
                        // @ts-ignore
                        map.pm.removeControls();
                    }
                };
            }
        }
    }, [map, readOnly, onZoneChange]);

    // Handle initialSafeZone changes (External updates)
    useEffect(() => {
        if (isInternalUpdate.current) {
            isInternalUpdate.current = false;
            return;
        }

        // Clear existing layer if any
        if (layerRef.current) {
            map.removeLayer(layerRef.current);
            layerRef.current = null;
            setLayer(null);
        }

        // Load new initial zone
        if (initialSafeZone) {
            try {
                const geoJsonLayer = L.geoJSON(initialSafeZone, {
                    style: {
                        color: readOnly ? '#10b981' : '#3388ff',
                        fillColor: readOnly ? '#10b981' : '#3388ff',
                        fillOpacity: 0.2
                    }
                });
                const layers = geoJsonLayer.getLayers();
                if (layers.length > 0) {
                    const initLayer = layers[0];
                    initLayer.addTo(map);
                    layerRef.current = initLayer;
                    setLayer(initLayer);

                    // Bind Tooltip if label exists
                    if (zoneLabel) {
                        initLayer.bindTooltip(zoneLabel, {
                            permanent: true,
                            direction: 'center',
                            className: 'font-sans text-xs font-bold bg-white/90 px-2 py-0.5 rounded shadow-sm border border-slate-200 text-slate-700'
                        });
                    }

                    if (!readOnly) {
                        // Make editable
                        // @ts-ignore
                        if ((initLayer as any).pm) (initLayer as any).pm.enable();

                        initLayer.on('pm:edit', (e: any) => {
                            isInternalUpdate.current = true;
                            const updatedGeoJson = (e.layer as any).toGeoJSON();
                            if (onZoneChange) onZoneChange(updatedGeoJson.geometry);
                        });
                        initLayer.on('pm:dragend', (e: any) => {
                            isInternalUpdate.current = true;
                            const updatedGeoJson = (e.layer as any).toGeoJSON();
                            if (onZoneChange) onZoneChange(updatedGeoJson.geometry);
                        });
                    }
                }
            } catch (err) {
                console.error("Error loading initial safe zone", err);
            }
        }
    }, [initialSafeZone, map, readOnly, zoneLabel, onZoneChange]); // Added zoneLabel and onZoneChange to deps for completeness

    return null;
};

export const LocationMap: React.FC<LocationMapProps> = ({
    initialSafeZone,
    onZoneChange,
    readOnly,
    userLocation,
    height = '400px',
    className,
    zoneLabel,
    existingCompanies,
    markers,
    lockOnSafeZone = false
}) => {
    const [center, setCenter] = useState<[number, number]>([14.5995, 120.9842]); // Manila
    // Capture the initial center for MapContainer initialization only.
    // This ensures MapContainer props remain stable, preventing re-initialization blinking.
    const [initialCenter] = useState<[number, number]>(center);
    const [viewBounds, setViewBounds] = useState<any>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const hasInitialFit = React.useRef(false);
    const hasFocusedUser = React.useRef(false);

    // Reset initial fit when zone changes (e.g. switching companies)
    useEffect(() => {
        hasInitialFit.current = false;
        hasFocusedUser.current = false;
    }, [initialSafeZone]);

    // Auto-locate on mount if not read-only
    useEffect(() => {
        if (!readOnly && navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setCenter([position.coords.latitude, position.coords.longitude]);
                },
                (error) => {
                    console.warn("Auto-location failed", error);
                    // Fail silently, user can still search or use button
                }
            );
        }
    }, [readOnly, initialSafeZone]);

    // Update view based on user location and safe zone
    useEffect(() => {
        // Priority 1: User Location (Highest Priority)
        // We always prioritize showing the user location if available
        if (userLocation) {
            if (!hasFocusedUser.current) {
                setCenter(userLocation);
                hasFocusedUser.current = true;
                // We also mark initial fit as true to prevent safe zone form overriding later
                // unless we explicitly want that behavior, but "dont lock on drawn area" suggests we prefer user.
                hasInitialFit.current = true;
            }
            return;
        }

        // We removed the Safe Zone auto-fit block here to satisfy the requirement:
        // "dont lock on the drawn area and always go to the coordinator location as default"
        // This ensures that even if user location is not yet known, we don't snap to the safe zone.
        // The map will stay at default center (Manila) until user location is found.

        // HOWEVER: For Live Tracking, we explicitly want to lock on the drawn area.
        if (lockOnSafeZone && initialSafeZone) {
            try {
                const layer = L.geoJSON(initialSafeZone);
                const bounds = layer.getBounds();
                if (bounds.isValid()) {
                    setViewBounds(bounds);
                    hasInitialFit.current = true;
                    return;
                }
            } catch (e) {
                console.warn("Failed to calculate safe zone bounds", e);
            }
        }
    }, [userLocation, initialSafeZone, readOnly, lockOnSafeZone]);

    // Allow updating view when center changes
    const MapController = () => {
        const map = useMap();
        useEffect(() => {
            map.setView(center, map.getZoom() || 13);
        }, [center, map]);

        useEffect(() => {
            if (viewBounds) {
                map.fitBounds(viewBounds);
            }
        }, [viewBounds, map]);
        return null;
    };

    const handleSearch = async () => {
        if (!searchQuery.trim()) return;

        setIsSearching(true);

        // 1. Try to search in existing companies first
        if (existingCompanies && existingCompanies.length > 0) {
            const lowerQuery = searchQuery.toLowerCase();
            const match = existingCompanies.find(c => c.name?.toLowerCase().includes(lowerQuery));

            if (match && match.safeZone) {
                try {
                    const layer = L.geoJSON(match.safeZone);
                    const bounds = layer.getBounds();
                    if (bounds.isValid()) {
                        setViewBounds(bounds);
                        setIsSearching(false);
                        return;
                    }
                } catch (e) {
                    console.warn("Failed to parse company safe zone", e);
                }
            }
        }

        // 2. Fallback to OpenStreetMap Nominatim
        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`);
            const data = await response.json();

            if (data && data.length > 0) {
                const { lat, lon, boundingbox } = data[0];
                const newCenter: [number, number] = [parseFloat(lat), parseFloat(lon)];
                setCenter(newCenter);

                if (boundingbox) {
                    // StartLat, EndLat, StartLon, EndLon
                    const bounds = [
                        [boundingbox[0], boundingbox[2]],
                        [boundingbox[1], boundingbox[3]]
                    ];
                    setViewBounds(bounds);
                }
            } else {
                alert('Location not found in maps or existing companies');
            }
        } catch (error) {
            console.error('Search failed', error);
            alert('Failed to search location');
        } finally {
            setIsSearching(false);
        }
    };

    // ... (existing code)

    return (
        <div className={`space-y-2 flex flex-col ${className || ''}`}>
            {!readOnly && (
                <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                    <div className="flex-1 flex gap-2 w-full">
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleSearch();
                                }
                            }}
                            placeholder="Search location (e.g. SM Megamall)"
                            className="flex-1 min-w-0 px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white dark:bg-slate-900 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500"
                        />
                        <button
                            type="button"
                            onClick={handleSearch}
                            disabled={isSearching}
                            className="px-4 py-2 bg-slate-800 dark:bg-slate-700 text-white rounded-lg text-sm font-medium hover:bg-slate-900 dark:hover:bg-slate-600 disabled:opacity-50 transition-colors shrink-0"
                        >
                            {isSearching ? '...' : 'Search'}
                        </button>
                    </div>
                    <button
                        type="button"
                        onClick={() => {
                            if (navigator.geolocation) {
                                navigator.geolocation.getCurrentPosition(
                                    (position) => {
                                        setCenter([position.coords.latitude, position.coords.longitude]);
                                    },
                                    (error) => {
                                        alert("Error getting location: " + error.message);
                                    }
                                );
                            } else {
                                alert("Geolocation is not supported by this browser.");
                            }
                        }}
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center shrink-0 w-full sm:w-auto"
                        title="Use My Location"
                    >
                        <MapIcon size={20} className="mr-2 sm:mr-0 content-center" />
                        <span className="sm:hidden">Use My Location</span>
                    </button>
                </div>
            )}

            <div style={{ height: height, width: '100%', zIndex: 0 }} className="relative">
                <MapContainer center={initialCenter} zoom={13} style={{ height: '100%', width: '100%' }}>
                    <MapController />
                    <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    />
                    <FeatureGroup>
                        <GeomanControls onZoneChange={onZoneChange} initialSafeZone={initialSafeZone} readOnly={readOnly} zoneLabel={zoneLabel} />
                    </FeatureGroup>
                    {userLocation && (
                        <Marker position={userLocation} icon={userIcon}>
                            <Popup>You are here</Popup>
                        </Marker>
                    )}
                    {markers && markers.map((marker, index) => (
                        <Marker key={index} position={marker.position} icon={userIcon}>
                            {marker.popup && marker.popup}
                            {marker.label && (
                                <Tooltip direction="bottom" offset={[0, 10]} opacity={1} permanent>
                                    <span className="font-bold text-xs">{marker.label}</span>
                                </Tooltip>
                            )}
                            {!marker.label && marker.tooltip && <Tooltip>{marker.tooltip}</Tooltip>}
                        </Marker>
                    ))}
                </MapContainer>

                {readOnly && (
                    <div className="absolute bottom-1.5 left-1.5 md:bottom-4 md:left-4 z-[400] flex flex-col md:flex-row items-start md:items-center gap-0.5 md:gap-3 px-1.5 py-1 md:px-3 md:py-1.5 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-md md:rounded-lg shadow-sm border border-white/50 dark:border-slate-700/50 text-[8px] md:text-xs pointer-events-none select-none">
                        <div className="flex items-center gap-1 min-w-0">
                            <span className="w-1 h-1 md:w-2 md:h-2 rounded-full bg-red-500 ring-1 ring-red-100 dark:ring-red-900/30 shrink-0"></span>
                            <span className="text-slate-600 dark:text-slate-400 font-medium whitespace-nowrap">Your Location</span>
                        </div>
                        <div className="flex items-center gap-1 min-w-0">
                            <span className="w-1 h-1 md:w-2 md:h-2 bg-emerald-500 opacity-50 border border-emerald-600 dark:border-emerald-500/50 rounded-[1px] md:rounded-sm shrink-0"></span>
                            <span className="text-slate-600 dark:text-slate-400 font-medium flex items-center gap-1 min-w-0">
                                <span className="whitespace-nowrap">Safe Zone:</span>
                                <span className="font-bold text-slate-800 dark:text-slate-200 truncate max-w-[100px] md:max-w-[200px]" title={zoneLabel || "Assigned Area"}>
                                    {zoneLabel || "Assigned Area"}
                                </span>
                            </span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
