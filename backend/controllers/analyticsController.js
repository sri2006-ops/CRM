const Lead = require('../models/Lead');
const Activity = require('../models/Activity');
const User = require('../models/User');

// @desc    Get dashboard stats
// @route   GET /api/analytics/stats
// @access  Private
exports.getDashboardStats = async (req, res) => {
    try {
        const totalLeads = await Lead.countDocuments();
        const convertedLeads = await Lead.countDocuments({ status: 'CONVERTED' });
        const rejectedLeads = await Lead.countDocuments({ status: 'REJECTED' });
        const pendingLeads = await Lead.countDocuments({ status: { $nin: ['CONVERTED', 'REJECTED'] } });

        // Status breakdown
        const statusStats = await Lead.aggregate([
            { $group: { _id: "$status", count: { $sum: 1 } } }
        ]);

        // Monthly stats (last 6 months)
        const monthlyStats = await Lead.aggregate([
            {
                $group: {
                    _id: { $month: "$createdAt" },
                    count: { $sum: 1 }
                }
            },
            { $sort: { "_id": 1 } }
        ]);

        res.json({
            summary: {
                totalLeads,
                convertedLeads,
                rejectedLeads,
                pendingLeads,
                conversionRate: totalLeads > 0 ? ((convertedLeads / totalLeads) * 100).toFixed(2) : 0
            },
            statusStats,
            monthlyStats
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get recent activity logs
// @route   GET /api/analytics/activity
// @access  Private
exports.getRecentActivity = async (req, res) => {
    try {
        const activities = await Activity.find()
            .populate('userId', 'name profileImage')
            .populate('targetLead', 'customerName')
            .sort({ timestamp: -1 })
            .limit(20);

        res.json(activities);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get team performance (CEO/Manager only)
// @route   GET /api/analytics/team
// @access  Private (CEO, Manager)
exports.getTeamPerformance = async (req, res) => {
    try {
        const performance = await Lead.aggregate([
            { $match: { assignedTo: { $ne: null } } },
            {
                $group: {
                    _id: "$assignedTo",
                    totalLeads: { $sum: 1 },
                    convertedLeads: {
                        $sum: { $cond: [{ $eq: ["$status", "CONVERTED"] }, 1, 0] }
                    }
                }
            }
        ]);

        const populatedPerformance = await User.populate(performance, { path: '_id', select: 'name email profileImage role' });

        res.json(populatedPerformance);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
