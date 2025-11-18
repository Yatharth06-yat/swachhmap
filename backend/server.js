const express = require('express');
const cors = require('cors');
const multer = require('multer');

console.log('🚀 Starting SwachhMap Express Server...');

const app = express();

// Configure multer for file uploads (in-memory storage)
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Sample issues data
const issues = [
  {
    _id: '1',
    title: 'Broken Street Light',
    description: 'Street light broken for 3 days on Main Street',
    category: 'Infrastructure',
    status: 'Reported',
    location: { lat: 28.6139, lng: 77.2090 },
    reportedBy: { name: 'John Doe' },
    createdAt: new Date('2024-01-15').toISOString()
  },
  {
    _id: '2',
    title: 'Garbage Overflow',
    description: 'Garbage bin overflowing near the park',
    category: 'Sanitation',
    status: 'In-progress',
    location: { lat: 28.6150, lng: 77.2100 },
    reportedBy: { name: 'Jane Smith' },
    createdAt: new Date('2024-01-16').toISOString()
  },
  {
    _id: '3',
    title: 'Pothole on Main Road',
    description: 'Large pothole causing traffic issues',
    category: 'Infrastructure',
    status: 'Resolved',
    location: { lat: 28.6160, lng: 77.2110 },
    reportedBy: { name: 'Mike Johnson' },
    createdAt: new Date('2024-01-17').toISOString()
  },
  {
    _id: '4',
    title: 'Water Leakage',
    description: 'Water pipe leaking on the sidewalk',
    category: 'Infrastructure',
    status: 'Reported',
    location: { lat: 28.6170, lng: 77.2120 },
    reportedBy: { name: 'Sarah Wilson' },
    createdAt: new Date('2024-01-18').toISOString()
  },

];

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get('/', (req, res) => {
  res.json({ 
    message: '✅ SwachhMap API is working!',
    timestamp: new Date().toISOString(),
    issuesCount: issues.length
  });
});

app.get('/api/issues', (req, res) => {
  console.log('📋 GET /api/issues - Sending', issues.length, 'issues');
  
  // Log first 3 issues with their locations for debugging
  if (issues.length > 0) {
    console.log('📍 Sample locations:');
    issues.slice(0, 3).forEach((issue, i) => {
      console.log(`   ${i + 1}. ${issue.title}: lat=${issue.location.lat}, lng=${issue.location.lng}`);
    });
  }
  
  res.json({
    success: true,
    count: issues.length,
    data: issues
  });
});

app.get('/api/issues/my-reports', (req, res) => {
  console.log('📋 GET /api/issues/my-reports - Sending', issues.length, 'issues');
  res.json({
    success: true,
    count: issues.length,
    data: issues
  });
});

app.get('/api/issues/admin/stats', (req, res) => {
  const stats = {
    totalIssues: issues.length,
    reportedIssues: issues.filter(i => i.status === 'Reported').length,
    inProgressIssues: issues.filter(i => i.status === 'In-progress').length,
    resolvedIssues: issues.filter(i => i.status === 'Resolved').length,
    categoryStats: [
      { _id: 'Infrastructure', count: issues.filter(i => i.category === 'Infrastructure').length },
      { _id: 'Sanitation', count: issues.filter(i => i.category === 'Sanitation').length },
      { _id: 'Garbage', count: issues.filter(i => i.category === 'Garbage').length },
      { _id: 'Other', count: issues.filter(i => i.category === 'Other').length }
    ].filter(cat => cat.count > 0)
  };
  
  console.log('📊 GET /api/issues/admin/stats - Sending stats:', stats);
  res.json({
    success: true,
    data: stats
  });
});

app.post('/api/issues', upload.single('image'), (req, res) => {
  console.log('📥 POST /api/issues - Received body:', req.body);
  console.log('📥 File received:', req.file ? req.file.originalname : 'No file');
  
  // Validate required fields
  if (!req.body.title || !req.body.title.trim()) {
    console.log('❌ Missing title');
    return res.status(400).json({
      success: false,
      message: 'Title is required'
    });
  }

  if (!req.body.description || !req.body.description.trim()) {
    console.log('❌ Missing description');
    return res.status(400).json({
      success: false,
      message: 'Description is required'
    });
  }

  // Parse and validate location
  let location = null;
  try {
    if (typeof req.body.location === 'string') {
      location = JSON.parse(req.body.location);
      console.log('📍 Parsed location from string:', location);
    } else if (req.body.location && typeof req.body.location === 'object') {
      location = req.body.location;
      console.log('📍 Using location object:', location);
    }
  } catch (e) {
    console.log('❌ Location parse error:', e.message);
    return res.status(400).json({
      success: false,
      message: 'Invalid location data'
    });
  }

  // Validate location has lat and lng
  if (!location || !location.lat || !location.lng) {
    console.log('❌ Missing or invalid location coordinates');
    return res.status(400).json({
      success: false,
      message: 'Valid GPS location (latitude and longitude) is required'
    });
  }

  // Validate coordinates are reasonable (not default values)
  if (location.lat < -90 || location.lat > 90 || location.lng < -180 || location.lng > 180) {
    console.log('❌ Invalid coordinate values');
    return res.status(400).json({
      success: false,
      message: 'Invalid GPS coordinates'
    });
  }
  
  // Handle image upload (convert to base64 for in-memory storage)
  let imageUrl = '';
  if (req.file) {
    // Convert buffer to base64 data URL
    const base64Image = req.file.buffer.toString('base64');
    imageUrl = `data:${req.file.mimetype};base64,${base64Image}`;
    console.log('📸 Image uploaded:', req.file.originalname, `(${Math.round(req.file.size / 1024)}KB)`);
  }

  const newIssue = {
    _id: Date.now().toString(),
    title: req.body.title.trim(),
    description: req.body.description.trim(),
    category: req.body.category || 'Other',
    location: {
      lat: Number(location.lat),
      lng: Number(location.lng)
    },
    imageUrl: imageUrl,
    status: 'Reported',
    reportedBy: { 
      name: req.body.reportedBy?.name || 'Anonymous User',
      email: req.body.reportedBy?.email || 'anonymous@example.com'
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  issues.unshift(newIssue);
  console.log('✅ POST /api/issues - Created issue:');
  console.log('   Title:', newIssue.title);
  console.log('   Location:', newIssue.location);
  console.log('   Category:', newIssue.category);
  console.log('   Has Image:', !!newIssue.imageUrl);
  console.log('   Total issues now:', issues.length);
  
  res.status(201).json({
    success: true,
    data: newIssue,
    message: 'Issue created successfully!'
  });
});

app.put('/api/issues/:id', (req, res) => {
  const issueId = req.params.id;
  const issueIndex = issues.findIndex(issue => issue._id === issueId);
  
  if (issueIndex === -1) {
    return res.status(404).json({ success: false, message: 'Issue not found' });
  }
  
  issues[issueIndex] = {
    ...issues[issueIndex],
    status: req.body.status,
    updatedAt: new Date().toISOString()
  };
  
  console.log(`✅ PUT /api/issues/${issueId} - Updated status to ${req.body.status}`);
  
  res.json({
    success: true,
    data: issues[issueIndex],
    message: 'Issue updated successfully!'
  });
});

app.delete('/api/issues/:id', (req, res) => {
  const issueId = req.params.id;
  const issueIndex = issues.findIndex(issue => issue._id === issueId);
  
  if (issueIndex === -1) {
    return res.status(404).json({ success: false, message: 'Issue not found' });
  }
  
  const deletedIssue = issues.splice(issueIndex, 1)[0];
  console.log(`🗑️ DELETE /api/issues/${issueId} - Deleted:`, deletedIssue.title);
  
  res.json({
    success: true,
    message: 'Issue deleted successfully!'
  });
});

const PORT = 8002;

app.listen(PORT, () => {
  console.log(`✅ SwachhMap Express Server running on http://localhost:${PORT}`);
  console.log(`📋 Issues loaded: ${issues.length}`);
  console.log(`🔗 Test: curl http://localhost:${PORT}/api/issues`);
});