const Issue = require('../models/Issue');
const { uploadToCloudinary, deleteFromCloudinary } = require('../utils/cloudinary');

// Demo issues data
const demoIssues = [
  {
    _id: '1',
    title: 'Broken Street Light',
    description: 'Street light on Main Street has been broken for 3 days, causing safety concerns.',
    category: 'Infrastructure',
    status: 'Reported',
    location: {
      address: 'Main Street, Downtown',
      coordinates: [77.2090, 28.6139]
    },
    imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400',
    reportedBy: {
      _id: '1',
      name: 'John Doe',
      email: 'john@demo.com'
    },
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15')
  },
  {
    _id: '2',
    title: 'Garbage Overflow',
    description: 'Garbage bin near the park is overflowing and attracting pests.',
    category: 'Sanitation',
    status: 'In-progress',
    location: {
      address: 'Central Park Area',
      coordinates: [77.2100, 28.6150]
    },
    imageUrl: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=400',
    reportedBy: {
      _id: '2',
      name: 'Jane Smith',
      email: 'jane@demo.com'
    },
    createdAt: new Date('2024-01-14'),
    updatedAt: new Date('2024-01-16')
  },
  {
    _id: '3',
    title: 'Pothole on Highway',
    description: 'Large pothole causing vehicle damage on the main highway.',
    category: 'Roads',
    status: 'Resolved',
    location: {
      address: 'Highway 101, Mile 15',
      coordinates: [77.2080, 28.6120]
    },
    imageUrl: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400',
    reportedBy: {
      _id: '1',
      name: 'John Doe',
      email: 'john@demo.com'
    },
    resolvedBy: {
      _id: '3',
      name: 'Admin User',
      email: 'admin@demo.com'
    },
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-18')
  },
  {
    _id: '4',
    title: 'Water Leakage',
    description: 'Water pipe leaking near residential area, wasting water.',
    category: 'Water Supply',
    status: 'Reported',
    location: {
      address: 'Residential Block A',
      coordinates: [77.2110, 28.6160]
    },
    imageUrl: 'https://images.unsplash.com/photo-1584464491033-06628f3a6b7b?w=400',
    reportedBy: {
      _id: '2',
      name: 'Jane Smith',
      email: 'jane@demo.com'
    },
    createdAt: new Date('2024-01-17'),
    updatedAt: new Date('2024-01-17')
  }
];

// Get all issues
const getAllIssues = async (req, res) => {
  try {
    let issues;
    try {
      issues = await Issue.find()
        .populate('reportedBy', 'name email')
        .populate('resolvedBy', 'name email')
        .sort({ createdAt: -1 });
    } catch (dbError) {
      console.log('Database not available, using demo issues');
      issues = demoIssues;
    }

    res.json({
      success: true,
      count: issues.length,
      data: issues
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get user's reports
const getMyReports = async (req, res) => {
  try {
    let userIssues;
    
    try {
      // Try to get from database
      userIssues = await Issue.find({ reportedBy: req.user._id })
        .populate('reportedBy', 'name email')
        .populate('assignedTo', 'name email')
        .sort({ createdAt: -1 });
    } catch (dbError) {
      console.log('Database not available, using demo issues');
      // For demo mode, return issues reported by demo user
      userIssues = demoIssues.filter(issue => 
        issue.reportedBy._id === '1' || issue.reportedBy.name === 'Demo User'
      );
    }

    res.json({
      success: true,
      count: userIssues.length,
      data: userIssues
    });
  } catch (error) {
    console.error('❌ Get my reports error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// Create new issue
const createIssue = async (req, res) => {
  try {
    console.log('📝 Creating new issue:', req.body);
    const { title, description, category, location, address } = req.body;
    
    if (!title || !description || !category || !location) {
      return res.status(400).json({ 
        success: false,
        message: 'Missing required fields: title, description, category, location' 
      });
    }

    let newIssue;
    
    try {
      // Try to save to database
      const locationData = typeof location === 'string' ? JSON.parse(location) : location;
      
      newIssue = new Issue({
        title,
        description,
        category,
        location: {
          type: 'Point',
          coordinates: [locationData.lng || locationData.longitude, locationData.lat || locationData.latitude],
          address: address || locationData.address
        },
        reportedBy: req.user._id,
        status: 'Reported'
      });

      await newIssue.save();
      await newIssue.populate('reportedBy', 'name email');
      
      console.log('✅ Issue saved to database:', newIssue.title);
      
    } catch (dbError) {
      console.log('Database not available, using demo mode');
      // Fallback to demo mode
      const locationData = typeof location === 'string' ? JSON.parse(location) : location;
      
      newIssue = {
        _id: Date.now().toString(),
        title,
        description,
        category,
        location: {
          coordinates: [locationData.lng || locationData.longitude, locationData.lat || locationData.latitude],
          address: address || locationData.address
        },
        status: 'Reported',
        reportedBy: {
          _id: req.user ? req.user._id : '1',
          name: req.user ? req.user.name : 'Demo User',
          email: req.user ? req.user.email : 'demo@example.com'
        },
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Add to demo issues array for this session
      demoIssues.unshift(newIssue);
    }

    res.status(201).json({
      success: true,
      data: newIssue,
      message: 'Issue reported successfully!'
    });
  } catch (error) {
    console.error('❌ Error creating issue:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// Update issue
const updateIssue = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // For demo mode, find and update issue in demo array
    const issueIndex = demoIssues.findIndex(issue => issue._id === id);
    if (issueIndex === -1) {
      return res.status(404).json({ message: 'Issue not found' });
    }

    // Update the issue
    demoIssues[issueIndex] = {
      ...demoIssues[issueIndex],
      ...req.body,
      updatedAt: new Date(),
      resolvedBy: status === 'Resolved' ? {
        _id: '1',
        name: 'Demo Admin',
        email: 'admin@demo.com'
      } : demoIssues[issueIndex].resolvedBy
    };

    res.json({
      success: true,
      data: demoIssues[issueIndex],
      message: 'Issue updated successfully! (Demo mode)'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete issue
const deleteIssue = async (req, res) => {
  try {
    const { id } = req.params;

    // For demo mode, remove issue from demo array
    const issueIndex = demoIssues.findIndex(issue => issue._id === id);
    if (issueIndex === -1) {
      return res.status(404).json({ message: 'Issue not found' });
    }

    // Remove the issue
    demoIssues.splice(issueIndex, 1);

    res.json({
      success: true,
      message: 'Issue deleted successfully! (Demo mode)'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get admin stats
const getAdminStats = async (req, res) => {
  try {
    let totalIssues, reportedIssues, inProgressIssues, resolvedIssues, categoryStats;
    
    try {
      totalIssues = await Issue.countDocuments();
      reportedIssues = await Issue.countDocuments({ status: 'Reported' });
      inProgressIssues = await Issue.countDocuments({ status: 'In-progress' });
      resolvedIssues = await Issue.countDocuments({ status: 'Resolved' });

      categoryStats = await Issue.aggregate([
        {
          $group: {
            _id: '$category',
            count: { $sum: 1 }
          }
        }
      ]);
    } catch (dbError) {
      console.log('Database not available, using demo stats');
      totalIssues = demoIssues.length;
      reportedIssues = demoIssues.filter(issue => issue.status === 'Reported').length;
      inProgressIssues = demoIssues.filter(issue => issue.status === 'In-progress').length;
      resolvedIssues = demoIssues.filter(issue => issue.status === 'Resolved').length;
      
      categoryStats = [
        { _id: 'Infrastructure', count: 1 },
        { _id: 'Sanitation', count: 1 },
        { _id: 'Roads', count: 1 },
        { _id: 'Water Supply', count: 1 }
      ];
    }

    res.json({
      success: true,
      data: {
        totalIssues,
        reportedIssues,
        inProgressIssues,
        resolvedIssues,
        categoryStats
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllIssues,
  getMyReports,
  createIssue,
  updateIssue,
  deleteIssue,
  getAdminStats
};