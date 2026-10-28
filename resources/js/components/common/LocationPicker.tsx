import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MapPin, Navigation, Loader2, AlertTriangle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { loadGoogleMaps, isGoogleMapsConfigured } from '../../lib/googleMapsLoader';
import LocationAutocompleteField from './LocationAutocompleteField';

/**
 * Default map center: Abhur, Jeddah, Saudi Arabia.
 * This is the business area context — NOT the selected location.
 */
const DEFAULT_CENTER = { lat: 21.7275, lng: 39.1270 };
const DEFAULT_ZOOM = 13;

interface LocationPickerProps {
  value: string;
  onChange: (value: string) => void;
  id?: string;
  required?: boolean;
  label?: React.ReactNode;
  placeholder?: string;
  className?: string;
  compact?: boolean;
}

type GeoErrorType = 'permissionDenied' | 'positionUnavailable' | 'timeout' | null;

export default function LocationPicker({
  value,
  onChange,
  id = 'location-picker',
  required = false,
  label,
  placeholder,
  className = '',
  compact = false,
}: LocationPickerProps) {
  const { t, i18n } = useTranslation();

  // --- State ---
  const [mapsAvailable, setMapsAvailable] = useState<boolean | null>(() => {
    return isGoogleMapsConfigured() ? null : false;
  });
  const [gettingLocation, setGettingLocation] = useState(false);
  const [geoError, setGeoError] = useState<GeoErrorType>(null);
  const [searchValue, setSearchValue] = useState(() => value || '');
  const [hasUserSelected, setHasUserSelected] = useState(() => Boolean(value));

  // --- Refs ---
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const geocoderRef = useRef<google.maps.Geocoder | null>(null);
  const listenersRef = useRef<google.maps.MapsEventListener[]>([]);
  const mountedRef = useRef(true);
  const geocodeRequestIdRef = useRef(0);
  const onChangeRef = useRef(onChange);
  const initialGeocodeDoneRef = useRef(false);

  // Keep latest onChange in ref to prevent stale closures in map/marker listeners
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  // Adjust state during render when prop value resets (React pattern for prop-derived state)
  const [prevValue, setPrevValue] = useState(value);
  if (value !== prevValue) {
    setPrevValue(value);
    if (!value) {
      setSearchValue('');
    }
  }

  // Update external Google Maps marker when external value is cleared
  useEffect(() => {
    if (!value && markerRef.current) {
      markerRef.current.setVisible(false);
    }
  }, [value]);

  // --- Derived ---
  const mapHeight = compact ? 180 : 220;

  // --- Helpers ---
  const reverseGeocode = useCallback((lat: number, lng: number) => {
    if (!geocoderRef.current || !mountedRef.current) return;

    const requestId = ++geocodeRequestIdRef.current;

    geocoderRef.current.geocode(
      { location: { lat, lng } },
      (results, status) => {
        // Prevent stale requests from overwriting newer selections
        if (!mountedRef.current || requestId !== geocodeRequestIdRef.current) return;

        if (status === google.maps.GeocoderStatus.OK && results && results[0]) {
          const address = results[0].formatted_address;
          onChangeRef.current(address);
          setHasUserSelected(true);
          setSearchValue(address);
        } else {
          // Graceful fallback: coordinates formatted as text
          const coordText = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
          onChangeRef.current(coordText);
          setHasUserSelected(true);
          setSearchValue(coordText);
        }
      }
    );
  }, []);

  const placeMarkerAt = useCallback((lat: number, lng: number, geocode: boolean = true) => {
    if (!mapRef.current) return;

    const position = new google.maps.LatLng(lat, lng);

    if (markerRef.current) {
      markerRef.current.setPosition(position);
      markerRef.current.setVisible(true);
    } else {
      markerRef.current = new google.maps.Marker({
        position,
        map: mapRef.current,
        draggable: true,
        animation: google.maps.Animation.DROP,
        title: t('locationPicker.selectedLocation'),
      });

      // Marker drag listener
      const dragListener = markerRef.current.addListener('dragend', () => {
        if (!markerRef.current || !mountedRef.current) return;
        const pos = markerRef.current.getPosition();
        if (pos) {
          mapRef.current?.panTo(pos);
          reverseGeocode(pos.lat(), pos.lng());
        }
      });
      listenersRef.current.push(dragListener);
    }

    mapRef.current.panTo(position);
    mapRef.current.setZoom(16);

    if (geocode) {
      reverseGeocode(lat, lng);
    }
  }, [reverseGeocode, t]);

  // Keep a stable ref for placeMarkerAt for use in map listeners
  const placeMarkerAtRef = useRef(placeMarkerAt);
  useEffect(() => {
    placeMarkerAtRef.current = placeMarkerAt;
  }, [placeMarkerAt]);

  // --- Initialize Google Maps ---
  useEffect(() => {
    if (!isGoogleMapsConfigured()) {
      return;
    }

    let cancelled = false;

    loadGoogleMaps(i18n.language)
      .then(() => {
        if (!cancelled && mountedRef.current) {
          setMapsAvailable(true);
        }
      })
      .catch(() => {
        if (!cancelled && mountedRef.current) {
          setMapsAvailable(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [i18n.language]);

  // --- Initialize Map + Autocomplete once mapsAvailable ---
  useEffect(() => {
    if (mapsAvailable !== true || !mapContainerRef.current) return;

    // Create map centered at default Abhur context
    const map = new google.maps.Map(mapContainerRef.current, {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      disableDefaultUI: true,
      zoomControl: true,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
      gestureHandling: 'greedy',
      clickableIcons: false,
    });
    mapRef.current = map;

    // Geocoder
    geocoderRef.current = new google.maps.Geocoder();

    // Map click listener
    const clickListener = map.addListener('click', (e: google.maps.MapMouseEvent) => {
      if (!mountedRef.current || !e.latLng) return;
      placeMarkerAtRef.current(e.latLng.lat(), e.latLng.lng());
    });
    listenersRef.current.push(clickListener);

    // Places Autocomplete
    if (searchInputRef.current) {
      const autocomplete = new google.maps.places.Autocomplete(searchInputRef.current, {
        types: ['geocode', 'establishment'],
        componentRestrictions: { country: 'sa' },
        fields: ['formatted_address', 'geometry', 'name'],
      });

      // Bias toward Abhur/Jeddah area (soft bias, SA-wide restriction)
      const jeddahBounds = new google.maps.LatLngBounds(
        new google.maps.LatLng(21.35, 39.05),
        new google.maps.LatLng(21.85, 39.35)
      );
      autocomplete.setBounds(jeddahBounds);

      const placeListener = autocomplete.addListener('place_changed', () => {
        if (!mountedRef.current) return;
        const place = autocomplete.getPlace();
        if (place?.geometry?.location) {
          const lat = place.geometry.location.lat();
          const lng = place.geometry.location.lng();
          placeMarkerAtRef.current(lat, lng, false);
          const readableAddress = place.formatted_address || place.name || '';
          onChangeRef.current(readableAddress);
          setHasUserSelected(true);
          setSearchValue(readableAddress);
        }
      });
      listenersRef.current.push(placeListener);
      autocompleteRef.current = autocomplete;
    }

    return () => {
      // Clean up all event listeners and map objects on unmount
      listenersRef.current.forEach((l) => google.maps.event.removeListener(l));
      listenersRef.current = [];

      if (markerRef.current) {
        google.maps.event.clearInstanceListeners(markerRef.current);
        markerRef.current.setMap(null);
        markerRef.current = null;
      }
      if (autocompleteRef.current) {
        google.maps.event.clearInstanceListeners(autocompleteRef.current);
        autocompleteRef.current = null;
      }
      if (mapRef.current) {
        google.maps.event.clearInstanceListeners(mapRef.current);
        mapRef.current = null;
      }
      geocoderRef.current = null;
    };
  }, [mapsAvailable]);

  // Existing Value Priority: If an existing location value is passed,
  // center the map and place the marker on it WITHOUT calling onChange.
  // This preserves the existing value while accurately displaying it.
  useEffect(() => {
    if (!mapsAvailable || !value || initialGeocodeDoneRef.current || !geocoderRef.current || !mapRef.current) {
      return;
    }
    initialGeocodeDoneRef.current = true;
    geocoderRef.current.geocode(
      { address: value, componentRestrictions: { country: 'sa' } },
      (results, status) => {
        if (!mountedRef.current || !mapRef.current) return;
        if (status === google.maps.GeocoderStatus.OK && results && results[0]?.geometry?.location) {
          const loc = results[0].geometry.location;
          mapRef.current.setCenter(loc);
          mapRef.current.setZoom(15);
          placeMarkerAtRef.current(loc.lat(), loc.lng(), false);
        }
      }
    );
  }, [mapsAvailable, value]);

  // --- Unmount guard ---
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // --- Handle "Use current location" ---
  const handleUseCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setGeoError('positionUnavailable');
      return;
    }

    setGettingLocation(true);
    setGeoError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (!mountedRef.current) return;
        setGettingLocation(false);
        const { latitude, longitude } = position.coords;
        placeMarkerAt(latitude, longitude);
      },
      (error) => {
        if (!mountedRef.current) return;
        setGettingLocation(false);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setGeoError('permissionDenied');
            break;
          case error.POSITION_UNAVAILABLE:
            setGeoError('positionUnavailable');
            break;
          case error.TIMEOUT:
            setGeoError('timeout');
            break;
          default:
            setGeoError('positionUnavailable');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  }, [placeMarkerAt]);

  // --- Geolocation error message ---
  const geoErrorMessage = geoError
    ? t(`locationPicker.${geoError}`)
    : null;

  // =====================================================
  // FALLBACK: No Google Maps available or configured
  // =====================================================
  if (mapsAvailable === false) {
    return (
      <LocationAutocompleteField
        id={id}
        value={value}
        onChange={onChange}
        required={required}
        label={label}
        placeholder={placeholder}
        className={className}
      />
    );
  }

  // =====================================================
  // LOADING: Google Maps is being loaded
  // =====================================================
  if (mapsAvailable === null) {
    return (
      <div className={`space-y-2 ${className}`}>
        {label && (
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
            {label} {required && <span className="text-red-500">*</span>}
          </label>
        )}
        <div className="flex items-center gap-2 text-gray-400 text-sm py-4">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>{t('locationPicker.gettingLocation')}</span>
        </div>
      </div>
    );
  }

  // =====================================================
  // MAIN RENDER: Google Maps available
  // =====================================================
  return (
    <div className={`space-y-3 ${className}`}>
      {/* Label */}
      {label && (
        <label htmlFor={`${id}-search`} className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}

      {/* Search Input */}
      <div className="relative group">
        <div className="absolute inset-y-0 end-0 pe-3 flex items-center pointer-events-none text-gray-400 group-focus-within:text-amber-500 transition-colors z-10">
          <MapPin className="h-5 w-5" aria-hidden="true" />
        </div>
        <input
          ref={searchInputRef}
          id={`${id}-search`}
          type="text"
          autoComplete="off"
          placeholder={placeholder || t('locationPicker.searchPlaceholder')}
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          onKeyDown={(e) => {
            // Prevent accidental form submission when selecting suggestions with Enter
            if (e.key === 'Enter') {
              e.preventDefault();
            }
          }}
          className="w-full pe-10 ps-4 py-2.5 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 shadow-sm placeholder:text-gray-400 dark:placeholder:text-gray-500 transition-shadow"
          aria-label={t('locationPicker.searchPlaceholder')}
        />
      </div>

      {/* Use Current Location Button */}
      <button
        type="button"
        onClick={handleUseCurrentLocation}
        disabled={gettingLocation}
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-amber-50 hover:border-amber-300 hover:text-amber-600 dark:hover:bg-amber-900/20 dark:hover:text-amber-400 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
        aria-label={t('locationPicker.useCurrentLocation')}
      >
        {gettingLocation ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>{t('locationPicker.gettingLocation')}</span>
          </>
        ) : (
          <>
            <Navigation className="w-4 h-4" />
            <span>{t('locationPicker.useCurrentLocation')}</span>
          </>
        )}
      </button>

      {/* Geolocation Error */}
      {geoErrorMessage && (
        <div className="flex items-start gap-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg" role="alert">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{geoErrorMessage}</span>
        </div>
      )}

      {/* Map Container */}
      <div className="relative rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 shadow-sm">
        <div
          ref={mapContainerRef}
          style={{ height: `${mapHeight}px`, width: '100%' }}
          className="bg-gray-100 dark:bg-gray-900"
        />
        {/* Drag hint overlay — visible only when a location has been selected */}
        {(hasUserSelected || Boolean(value)) && (
          <div className="absolute bottom-2 start-2 bg-black/60 text-white text-[11px] px-2 py-1 rounded-md pointer-events-none select-none">
            {t('locationPicker.dragToAdjust')}
          </div>
        )}
      </div>

      {/* Selected Location Display */}
      {value && (
        <div className="flex items-start gap-2 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg px-3 py-2.5">
          <MapPin className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-amber-700 dark:text-amber-300 mb-0.5">
              {t('locationPicker.selectedLocation')}
            </p>
            <p className="text-sm text-gray-800 dark:text-gray-200 break-words leading-relaxed">
              {value}
            </p>
          </div>
        </div>
      )}

      {/* Hidden input for HTML5 required form validation with focus redirection */}
      {required && (
        <input
          type="text"
          required
          value={value}
          onChange={() => {}}
          onInvalid={() => {
            searchInputRef.current?.focus();
          }}
          className="opacity-0 absolute w-px h-px pointer-events-none -z-10"
          id={id}
          tabIndex={-1}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
