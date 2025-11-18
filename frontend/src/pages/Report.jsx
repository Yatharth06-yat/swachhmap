import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import Ri from '../styles/Report.png';
import successSound from '../styles/syyy.mp3'; // ✅ Audio feedback file
import '../styles/Report.css';

const Report = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Garbage',
    location: null // No default location - user must capture it
  });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);

  const navigate = useNavigate();
  const watchIdRef = useRef(null);
  const audioRef = useRef(null); // ✅ Ref for audio element

  // Prefill handler + cleanup geolocation
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const prefillData = urlParams.get('prefill');

    if (prefillData) {
      try {
        const parsedData = JSON.parse(decodeURIComponent(prefillData));
        setFormData(prev => ({
          ...prev,
          title: parsedData.title || '',
          description: parsedData.description || '',
          category: parsedData.category || 'Garbage',
          location: parsedData.location || null // Don't prefill location
        }));
        toast.info('📝 Form pre-filled with similar issue data. Please capture your location.');
      } catch (error) {
        console.error('Error parsing prefill data:', error);
      }
    }

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  // 📍 Get current location once
  const getCurrentLocation = () => {
    setLocationLoading(true);
    if (!navigator.geolocation) {
      toast.error('Geolocation not supported');
      setLocationLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        setFormData(prev => ({
          ...prev,
          location: { lat: latitude, lng: longitude, accuracy }
        }));
        toast.success(`📍 Location detected! (±${Math.round(accuracy)}m)`);
        setLocationLoading(false);
      },
      () => {
        toast.error('Unable to get location. Using default.');
        setLocationLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  // 📡 Continuous tracking
  const startLiveTracking = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation not supported');
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        setFormData(prev => ({
          ...prev,
          location: { lat: latitude, lng: longitude, accuracy }
        }));
        toast.info(`📡 Updated (±${Math.round(accuracy)}m)`, { autoClose: 1200 });
      },
      () => toast.error('Live tracking failed'),
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );
    watchIdRef.current = watchId;
  };

  // Input change
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Image upload
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file && file.size <= 5 * 1024 * 1024) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    } else {
      toast.error('Image must be < 5MB');
    }
  };

  // 📨 Submit report
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.title.trim()) {
      toast.error('❌ Please enter a title for the issue');
      return;
    }

    if (!formData.description.trim()) {
      toast.error('❌ Please enter a description for the issue');
      return;
    }

    // Require location to be captured
    if (!formData.location) {
      toast.error('📍 Please capture your GPS location before submitting!');
      return;
    }

    if (!formData.location.lat || !formData.location.lng) {
      toast.error('📍 Invalid location data. Please capture your location again.');
      return;
    }

    setLoading(true);
    console.log('📤 Submitting report with location:', formData.location);
    
    try {
      let res;

      if (image) {
        const submitData = new FormData();
        submitData.append('title', formData.title);
        submitData.append('description', formData.description);
        submitData.append('category', formData.category);
        submitData.append('location', JSON.stringify({
          lat: formData.location.lat,
          lng: formData.location.lng
        }));
        submitData.append('image', image);

        console.log('📤 Sending with image (FormData)');
        res = await api.post('/api/issues', submitData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        const submitData = {
          title: formData.title,
          description: formData.description,
          category: formData.category,
          location: {
            lat: formData.location.lat,
            lng: formData.location.lng
          }
        };

        console.log('📤 Sending without image (JSON):', submitData);
        res = await api.post('/api/issues', submitData);
      }

      console.log("✅ Server response:", res.data);

      if (res.data.success) {
        toast.success('🎉 Report submitted successfully! Redirecting to map in 12 seconds...', { 
          autoClose: 12000,
          position: 'top-center'
        });

        // Play success sound
        if (audioRef.current) {
          const playPromise = audioRef.current.play();
          if (playPromise !== undefined) {
            playPromise.catch(() => console.warn('Autoplay blocked'));
          }
        }

        // Reset form
        setFormData({
          title: '',
          description: '',
          category: 'Garbage',
          location: null // Reset to no location
        });
        setImage(null);
        setPreview(null);

        // Navigate to map after 12 seconds
        setTimeout(() => {
          navigate('/map');
        }, 11000);
      } else {
        toast.error(res.data.message || 'Unexpected response from server');
      }

    } catch (error) {
      console.error('❌ Error submitting report:', error);
      toast.error(error.response?.data?.message || 'Failed to submit report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg">
      <div className="card">
        <div className="ri">
          <img src={Ri} alt="Report" />
        </div>
        <div className="form-side">
          <div className="report-header">
            <h1>📍 Report an Issue</h1>
            <p>Help improve your community by reporting civic problems</p>
          </div>

          <form className="report-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Issue Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                placeholder="Brief issue title"
              />
            </div>

            <div className="form-group">
              <label>Category *</label>
              <select name="category" value={formData.category} onChange={handleChange}>
                <option value="Garbage">🗑️ Garbage</option>
                <option value="Pothole">🕳️ Pothole</option>
                <option value="Waterlogging">💧 Waterlogging</option>
                <option value="Sanitation">🚿 Sanitation</option>
              </select>
            </div>

            <div className="form-group">
              <label>Description *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="4"
                placeholder="Describe the issue clearly"
                required
              />
            </div>

            <div className="form-group">
              <label>Upload Photo</label>
              <div
                className="upload-area"
                onClick={() => document.getElementById('imageUpload').click()}
              >
                {preview ? (
                  <img
                    src={preview}
                    alt="Preview"
                    style={{
                      maxWidth: '100%',
                      borderRadius: '10px',
                      marginBottom: '0.5rem'
                    }}
                  />
                ) : (
                  <p className="upload-text">📷 Click or drag to upload an image</p>
                )}
              </div>
              <input
                type="file"
                id="imageUpload"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleImageChange}
              />
              <small>Optional: Max 5MB</small>
            </div>

            <div className="form-group location-area">
              {formData.location ? (
                <>
                  <p>✅ Latitude: {formData.location.lat.toFixed(6)}</p>
                  <p>✅ Longitude: {formData.location.lng.toFixed(6)}</p>
                  <p>
                    Accuracy:{' '}
                    {formData.location.accuracy
                      ? `±${Math.round(formData.location.accuracy)} m`
                      : 'N/A'}
                  </p>
                  <button
                    type="button"
                    className="submit-btn"
                    onClick={getCurrentLocation}
                    disabled={locationLoading}
                    style={{ background: '#059669', marginTop: '0.5rem' }}
                  >
                    {locationLoading ? 'Updating...' : '🔄 Update Location'}
                  </button>
                </>
              ) : (
                <>
                  <p style={{ color: '#dc2626', fontWeight: 'bold' }}>
                    ⚠️ Location not captured yet
                  </p>
                  <p style={{ fontSize: '14px', color: '#6b7280' }}>
                    Click the button below to capture your current GPS location
                  </p>
                  <button
                    type="button"
                    className="submit-btn"
                    onClick={getCurrentLocation}
                    disabled={locationLoading}
                    style={{ marginTop: '0.5rem' }}
                  >
                    {locationLoading ? 'Fetching...' : '📍 Capture My Location'}
                  </button>
                  <button
                    type="button"
                    className="submit-btn"
                    onClick={startLiveTracking}
                    style={{ background: '#059669', marginTop: '0.5rem' }}
                  >
                    🟢 Start Live Tracking
                  </button>
                </>
              )}
            </div>

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? 'Submitting...' : '📨 Submit Report'}
            </button>
          </form>
        </div>
      </div>
      {/* ✅ Success audio feedback */}
      <audio ref={audioRef} src={successSound} preload="auto"></audio>
    </div>
  );
};

export default Report;
