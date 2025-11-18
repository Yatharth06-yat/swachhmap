import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../utils/api';

const MyReportsSafe = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMyReports();
    const interval = setInterval(fetchMyReports, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchMyReports = async () => {
    try {
      setError(null);
      const response = await api.get('/api/issues/my-reports');
      
      // Extract data safely
      let rawData = [];
      if (response.data && response.data.success && Array.isArray(response.data.data)) {
        rawData = response.data.data;
      } else if (Array.isArray(response.data)) {
        rawData = response.data;
      }

      // Convert everything to safe strings
      const safeIssues = rawData.map((item, index) => {
        const safeItem = {
          id: String(item._id || item.id || index),
          title: String(item.title || 'Untitled Issue'),
          description: String(item.description || 'No description provided'),
          category: String(item.category || 'Other'),
          status: String(item.status || 'Reported'),
          createdAt: String(item.createdAt || new Date().toISOString()),
          location: 'Location not available'
        };

        // Handle location safely
        try {
          if (item.location && typeof item.location === 'object') {
            const lat = Number(item.location.lat);
            const lng = Number(item.location.lng);
            if (!isNaN(lat) && !isNaN(lng)) {
              safeItem.location = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
            }
          }
        } catch (e) {
          // Keep default location text
        }

        return safeItem;
      });

      setIssues(safeIssues);
    } catch (error) {
      console.error('Fetch error:', error);
      setError(error.message);
      toast.error('Failed to fetch reports');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <h2>📋 My Reports</h2>
        <p>Loading your reports...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <h2>📋 My Reports</h2>
        <p style={{ color: 'red' }}>Error: {error}</p>
        <button onClick={fetchMyReports} style={{ padding: '10px 20px', marginTop: '10px' }}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px' }}>
      <h1>📋 My Reports ({issues.length})</h1>
      
      <button 
        onClick={fetchMyReports}
        style={{
          padding: '10px 20px',
          backgroundColor: '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer',
          marginBottom: '20px'
        }}
      >
        🔄 Refresh
      </button>

      {issues.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <p>📭 No reports found</p>
          <p>Submit your first report to see it here!</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '20px' }}>
          {issues.map((issue, index) => (
            <div 
              key={`issue-${index}-${issue.id}`}
              style={{
                border: '1px solid #ddd',
                borderRadius: '8px',
                padding: '20px',
                backgroundColor: '#f9f9f9'
              }}
            >
              <h3 style={{ margin: '0 0 10px 0', color: '#333' }}>
                {issue.title}
              </h3>
              
              <p style={{ margin: '0 0 10px 0', color: '#666' }}>
                {issue.description}
              </p>
              
              <div style={{ fontSize: '14px', color: '#888' }}>
                <p><strong>Category:</strong> {issue.category}</p>
                <p><strong>Status:</strong> 
                  <span style={{
                    padding: '2px 8px',
                    borderRadius: '4px',
                    backgroundColor: issue.status === 'Reported' ? '#ffebee' : 
                                   issue.status === 'In-progress' ? '#fff3e0' : '#e8f5e8',
                    color: issue.status === 'Reported' ? '#c62828' : 
                           issue.status === 'In-progress' ? '#ef6c00' : '#2e7d32',
                    marginLeft: '5px'
                  }}>
                    {issue.status}
                  </span>
                </p>
                <p><strong>Location:</strong> {issue.location}</p>
                <p><strong>Reported:</strong> {new Date(issue.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyReportsSafe;