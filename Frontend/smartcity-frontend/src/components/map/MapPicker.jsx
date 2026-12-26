import { useEffect, useState } from 'react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import toast from 'react-hot-toast';
import { DEFAULT_MAP_CENTER } from '../../utils/constants.js';
import { formatCoords } from '../../utils/format.js';
import { pinIcon } from './pinIcon.js';
import { reverseGeocode, searchPlace } from './geocode.js';
import Icon from '../ui/Icon.jsx';
import Button from '../ui/Button.jsx';

function ClickToPlace({ onPick }) {
  useMapEvents({
    click(event) {
      onPick(event.latlng.lat, event.latlng.lng);
    },
  });
  return null;
}

// Moves the map only when `focus` changes (search / "use my location"), not on every click.
function FlyTo({ focus }) {
  const map = useMap();
  useEffect(() => {
    if (focus) map.flyTo([focus.lat, focus.lng], Math.max(map.getZoom(), 16), { duration: 0.6 });
  }, [focus, map]);
  return null;
}

const round = (n) => Math.round(n * 1e6) / 1e6;

/**
 * Controlled by the parent (Formik):
 *   latitude / longitude : number | ''   current pin
 *   onChange({ latitude, longitude })     user placed the pin
 *   onAddress(text)                       a street address was resolved for the pin
 */
export default function MapPicker({ latitude, longitude, onChange, onAddress, error }) {
  const hasPin = latitude !== '' && latitude !== null && longitude !== '' && longitude !== null;
  const [focus, setFocus] = useState(null);
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);

  async function resolveAddress(lat, lng) {
    try {
      const text = await reverseGeocode(lat, lng);
      if (text && onAddress) onAddress(text);
    } catch {
      /* the user can still type the address by hand */
    }
  }

  function place(lat, lng, { fly = false, address } = {}) {
    const latitudeValue = round(lat);
    const longitudeValue = round(lng);
    onChange({ latitude: latitudeValue, longitude: longitudeValue });
    if (fly) setFocus({ lat: latitudeValue, lng: longitudeValue });
    if (address) {
      if (onAddress) onAddress(address);
    } else {
      resolveAddress(latitudeValue, longitudeValue);
    }
  }

  function locateMe() {
    if (!navigator.geolocation) {
      toast.error('Your browser does not support location access.');
      return;
    }
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setBusy(false);
        place(position.coords.latitude, position.coords.longitude, { fly: true });
      },
      () => {
        setBusy(false);
        toast.error('We could not get your location. Allow access, or click the map instead.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function search() {
    const text = query.trim();
    if (!text) return;
    setBusy(true);
    try {
      const found = await searchPlace(text);
      if (!found) {
        toast.error('No place found for that search. Try a nearby landmark.');
      } else {
        place(found.lat, found.lng, { fly: true, address: found.address });
      }
    } catch {
      toast.error('Place search is unavailable right now. Click the map to drop a pin.');
    } finally {
      setBusy(false);
    }
  }

  const center = hasPin ? [Number(latitude), Number(longitude)] : DEFAULT_MAP_CENTER;

  return (
    <div className={`field${error ? ' field--error' : ''}`}>
      <span className="field__label">
        Location<span className="field__req" aria-hidden="true"> *</span>
      </span>

      <div className="map-tools">
        <div className="map-tools__search">
          <input
            className="input"
            type="search"
            placeholder="Search a street or landmark"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              // Enter must search, not submit the surrounding form.
              if (e.key === 'Enter') {
                e.preventDefault();
                search();
              }
            }}
            aria-label="Search a place"
          />
          <Button variant="secondary" icon="search" onClick={search} disabled={busy}>
            Search
          </Button>
        </div>
        <Button variant="secondary" icon="locate" onClick={locateMe} disabled={busy}>
          Use my location
        </Button>
      </div>

      <div className="map map--picker">
        <MapContainer center={center} zoom={hasPin ? 16 : 12} scrollWheelZoom style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickToPlace onPick={(lat, lng) => place(lat, lng)} />
          <FlyTo focus={focus} />
          {hasPin ? <Marker position={[Number(latitude), Number(longitude)]} icon={pinIcon} /> : null}
        </MapContainer>
      </div>

      {error ? (
        <p className="field__error" role="alert">
          <Icon name="alert" size={14} /> {error}
        </p>
      ) : (
        <p className="field__hint">
          {hasPin ? `Pin placed at ${formatCoords(latitude, longitude)}. Click the map to move it.` : 'Click the map to drop a pin on the problem.'}
        </p>
      )}
    </div>
  );
}
