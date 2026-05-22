const express = require('express');
const router = express.Router();
const { 
    getDashboardStats, 
    getRecentActivity, 
    getTeamPerformance 
} = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/auth');

router.get('/stats', protect, getDashboardStats);
router.get('/activity', protect, getRecentActivity);
router.get('/team', protect, authorize('CEO', 'SALES_MANAGER'), getTeamPerformance);

module.exports = router;
