import { MapContainer, Marker, TileLayer } from 'react-leaflet';
import { pinIcon } from './pinIcon.js';

// Read-only map used on the complaint detail page.
export default function MapView({ latitude, longitude }) {
  if (latitude === null || latitude === undefined || longitude === null || longitude === undefined) return null;
  const position = [Number(latitude), Number(longitude)];
  return (
    <div className="map map--view">
      <MapContainer center={position} zoom={16} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={position} icon={pinIcon} />
      </MapContainer>
    </div>
  );
}
