import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GoogleMap, Marker, useJsApiLoader } from '@react-google-maps/api';

const LIBRARIES = ['places'];
const DEFAULT_CENTER = { lat: 24.7136, lng: 46.6753 };

const containerStyle = {
  width: '100%',
  height: '300px',
};

const mapOptions = {
  disableDefaultUI: false,
  zoomControl: true,
  streetViewControl: false,
  mapTypeControl: false,
  fullscreenControl: false,
  clickableIcons: false,
};

export default function MapPicker({
  value,
  onChange,
  lang = 'en',
  searchPlaceholder = 'Search a place',
  locatingLabel = 'Locating you…',
  useMyLocationLabel = 'Use my location',
  loadingLabel = 'Loading map…',
  errorLabel = 'Map failed to load',
}) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: apiKey || '',
    libraries: LIBRARIES,
    language: lang,
  });

  const initialPosition = useMemo(() => {
    if (value && typeof value.lat === 'number' && typeof value.lng === 'number') {
      return { lat: value.lat, lng: value.lng };
    }
    return null;
  }, [value]);

  const [position, setPosition] = useState(initialPosition);
  const [locating, setLocating] = useState(false);
  const [authFailed, setAuthFailed] = useState(false);
  const mapRef = useRef(null);
  const geocoderRef = useRef(null);
  const autocompleteHostRef = useRef(null);

  useEffect(() => {
    const prev = window.gm_authFailure;
    window.gm_authFailure = () => setAuthFailed(true);
    return () => {
      window.gm_authFailure = prev;
    };
  }, []);

  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const reverseGeocode = useCallback((latLng) => {
    if (!window.google || !window.google.maps) return;
    if (!geocoderRef.current) {
      geocoderRef.current = new window.google.maps.Geocoder();
    }
    geocoderRef.current.geocode({ location: latLng }, (results, status) => {
      if (status === 'OK' && results && results[0]) {
        onChangeRef.current?.({
          lat: latLng.lat,
          lng: latLng.lng,
          formattedAddress: results[0].formatted_address,
          placeId: results[0].place_id,
        });
      } else {
        onChangeRef.current?.({
          lat: latLng.lat,
          lng: latLng.lng,
          formattedAddress: '',
          placeId: '',
        });
      }
    });
  }, []);

  const panTo = useCallback((latLng) => {
    if (mapRef.current) {
      mapRef.current.panTo(latLng);
      const currentZoom = mapRef.current.getZoom();
      if (!currentZoom || currentZoom < 14) {
        mapRef.current.setZoom(16);
      }
    }
  }, []);

  const useMyLocation = useCallback(() => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const latLng = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setPosition(latLng);
        panTo(latLng);
        reverseGeocode(latLng);
        setLocating(false);
      },
      () => {
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, [panTo, reverseGeocode]);

  useEffect(() => {
    if (!isLoaded) return;
    if (initialPosition) return;
    useMyLocation();
  }, [isLoaded, initialPosition, useMyLocation]);

  useEffect(() => {
    if (!isLoaded) return;
    const host = autocompleteHostRef.current;
    if (!host) return;
    const PlaceAutocompleteElement =
      window.google?.maps?.places?.PlaceAutocompleteElement;
    if (!PlaceAutocompleteElement) return;
    if (host.firstChild) return;

    const el = new PlaceAutocompleteElement();
    el.style.width = '100%';
    if (searchPlaceholder) {
      try {
        el.setAttribute('placeholder', searchPlaceholder);
      } catch (_) {
        // older versions ignore unknown attrs silently
      }
    }

    const handler = async (event) => {
      try {
        const prediction = event.placePrediction;
        if (!prediction) return;
        const place = prediction.toPlace();
        await place.fetchFields({
          fields: ['displayName', 'formattedAddress', 'location', 'id'],
        });
        if (!place.location) return;
        const latLng = {
          lat:
            typeof place.location.lat === 'function'
              ? place.location.lat()
              : place.location.lat,
          lng:
            typeof place.location.lng === 'function'
              ? place.location.lng()
              : place.location.lng,
        };
        setPosition(latLng);
        panTo(latLng);
        onChangeRef.current?.({
          lat: latLng.lat,
          lng: latLng.lng,
          formattedAddress: place.formattedAddress || place.displayName || '',
          placeId: place.id || '',
        });
      } catch (err) {
        console.error('Place selection failed', err);
      }
    };

    el.addEventListener('gmp-select', handler);
    host.appendChild(el);

    return () => {
      el.removeEventListener('gmp-select', handler);
      if (el.parentNode) el.parentNode.removeChild(el);
    };
  }, [isLoaded, panTo, searchPlaceholder]);

  const handleMapLoad = useCallback((map) => {
    mapRef.current = map;
  }, []);

  const handleMapClick = useCallback(
    (e) => {
      const latLng = { lat: e.latLng.lat(), lng: e.latLng.lng() };
      setPosition(latLng);
      reverseGeocode(latLng);
    },
    [reverseGeocode]
  );

  const handleMarkerDragEnd = useCallback(
    (e) => {
      const latLng = { lat: e.latLng.lat(), lng: e.latLng.lng() };
      setPosition(latLng);
      reverseGeocode(latLng);
    },
    [reverseGeocode]
  );

  if (!apiKey) {
    return (
      <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800">
        Missing <code>VITE_GOOGLE_MAPS_API_KEY</code>. Add it to your{' '}
        <code>.env</code> file and restart the dev server.
      </div>
    );
  }

  if (loadError || authFailed) {
    return (
      <div className="space-y-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        <div className="font-semibold">{errorLabel}</div>
        <div className="text-xs text-red-600">
          Check that your API key allows this origin (HTTP referrers) and that
          <strong> Maps JavaScript API</strong>, <strong>Places API (New)</strong>,
          and <strong>Geocoding API</strong> are enabled. Then hard-reload the page.
        </div>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="grid h-[300px] place-content-center rounded-2xl border border-ink-200 bg-ink-50 text-sm text-ink-500">
        {loadingLabel}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <div ref={autocompleteHostRef} className="map-autocomplete-host flex-1" />
        <button
          type="button"
          onClick={useMyLocation}
          className="btn-outline whitespace-nowrap !py-2.5 !text-sm"
          disabled={locating}
        >
          {locating ? locatingLabel : useMyLocationLabel}
        </button>
      </div>
      <div className="overflow-hidden rounded-2xl border border-ink-100">
        <GoogleMap
          mapContainerStyle={containerStyle}
          center={position || DEFAULT_CENTER}
          zoom={position ? 16 : 11}
          options={mapOptions}
          onClick={handleMapClick}
          onLoad={handleMapLoad}
        >
          {position && (
            <Marker
              position={position}
              draggable
              onDragEnd={handleMarkerDragEnd}
            />
          )}
        </GoogleMap>
      </div>
    </div>
  );
}
