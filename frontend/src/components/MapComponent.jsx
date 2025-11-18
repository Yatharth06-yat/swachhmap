
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom icons for statuses
const createIcon = (color) =>
  L.divIcon({
    className: 'custom-div-icon',
    html: `<div style="background-color:${color};width:20px;height:20px;border-radius:50%;border:2px solid white;"></div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });

const statusIcons = {
  Reported: createIcon('#ff4444'),
  'In-progress': createIcon('#ffaa00'),
  Resolved: createIcon('#44ff44'),
};

const MapComponent = ({ issues, center = [28.6139, 77.2090], zoom = 12 }) => {
  console.log('MapComponent received issues:', issues);
  console.log(' Issues count:', issues?.length || 0);

  const safeIssues = Array.isArray(issues) ? issues : [];
  
  console.log('🗺️ Safe issues for rendering:', safeIssues.length);

  return (
    <div>
      <div style={{ padding: '10px', background: '#f0f0f0', marginBottom: '10px' }}>
        <strong>Debug Info:</strong> Showing {safeIssues.length} issues on map
        {safeIssues.length > 0 && (
          <div>
            <strong>Legend:</strong> 🔴 Reported • 🟡 In Progress • 🟢 Resolved
          </div>
        )}
      </div>
      
      <MapContainer center={center} zoom={zoom} style={{ height: '500px', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {safeIssues.map((issue, index) => {
          console.log(`🗺️ Rendering marker ${index}:`, issue);

          if (!issue.location || !issue.location.lat || !issue.location.lng) {
            console.warn('⚠️ Issue missing location:', issue);
            return null;
          }

          // ✅ RETURN Marker properly
          return (
            <Marker
              key={issue._id || `marker-${index}`}
              position={[Number(issue.location.lat), Number(issue.location.lng)]}
              icon={statusIcons[issue.status] || statusIcons.Reported}
            >
              <Popup>
                <div className="popup-content">
                  <h4>{String(issue.title || 'Untitled')}</h4>
                  <p><strong>Category:</strong> {String(issue.category || 'Other')}</p>
                  <p>
                    <strong>Status:</strong>{' '}
                    <span className={`status-badge status-${(issue.status || 'reported').toLowerCase()}`}>
                      {issue.status || 'Reported'}
                    </span>
                  </p>
                  <p><strong>Description:</strong> {String(issue.description || 'No description')}</p>

                  {issue.imageUrl && (
                    <img
                      src={issue.imageUrl}
                      alt="Issue"
                      style={{ width: '100%', maxWidth: '200px', height: 'auto' }}
                    />
                  )}

                  <p><strong>Reported by:</strong> {issue.reportedBy?.name || 'Unknown'}</p>
                  <p><strong>Date:</strong> {new Date(issue.createdAt || Date.now()).toLocaleDateString()}</p>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default MapComponent;
