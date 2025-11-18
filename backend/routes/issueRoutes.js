const express = require('express');
const {
  getAllIssues,
  getMyReports,
  createIssue,
  updateIssue,
  deleteIssue,
  getAdminStats
} = require('../controllers/issueController');
const { auth, adminAuth } = require('../middleware/authMiddleware');
const { upload } = require('../utils/cloudinary');

const router = express.Router();

router.get('/', getAllIssues);
router.get('/my-reports', getMyReports);
router.post('/', upload.single('image'), createIssue);
router.put('/:id', updateIssue);
router.delete('/:id', deleteIssue);
router.get('/admin/stats', getAdminStats);

module.exports = router;