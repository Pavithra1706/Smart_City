import L from 'leaflet';

// A CSS-drawn pin: avoids Leaflet's default marker images, which break under bundlers.
export const pinIcon = L.divIcon({
  className: 'map-pin',
  html: '<span class="map-pin__dot"></span>',
  iconSize: [28, 28],
  iconAnchor: [14, 34],
});
