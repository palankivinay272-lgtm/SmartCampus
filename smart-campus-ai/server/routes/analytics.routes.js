const express = require('express');
const Complaint = require('../models/Complaint');
const { authMiddleware, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

// All routes require admin authentication
router.use(authMiddleware, authorize('admin'));

// @route   GET /api/analytics/statistics
// @desc    Get overall statistics
// @access  Private (Admin)
router.get('/statistics', async (req, res, next) => {
    try {
        const total = await Complaint.countDocuments();
        const submitted = await Complaint.countDocuments({ status: 'submitted' });
        const inProgress = await Complaint.countDocuments({ status: 'progress' });
        const resolved = await Complaint.countDocuments({ status: 'resolved' });

        // Category breakdown
        const byCategory = await Complaint.aggregate([
            {
                $group: {
                    _id: '$category',
                    count: { $sum: 1 }
                }
            }
        ]);

        // Priority breakdown
        const byPriority = await Complaint.aggregate([
            {
                $group: {
                    _id: '$priority',
                    count: { $sum: 1 }
                }
            }
        ]);

        // Average resolution time
        const resolvedComplaints = await Complaint.find({ status: 'resolved', resolvedAt: { $exists: true } });
        let avgResolutionTime = 0;

        if (resolvedComplaints.length > 0) {
            const totalTime = resolvedComplaints.reduce((sum, complaint) => {
                const created = new Date(complaint.createdAt);
                const resolved = new Date(complaint.resolvedAt);
                const days = (resolved - created) / (1000 * 60 * 60 * 24);
                return sum + days;
            }, 0);
            avgResolutionTime = (totalTime / resolvedComplaints.length).toFixed(1);
        }

        // Top locations
        const topLocations = await Complaint.aggregate([
            {
                $group: {
                    _id: '$location',
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } },
            { $limit: 5 },
            {
                $project: {
                    location: '$_id',
                    count: 1,
                    _id: 0
                }
            }
        ]);

        res.json({
            success: true,
            statistics: {
                total,
                submitted,
                inProgress,
                resolved,
                byCategory: byCategory.reduce((acc, item) => {
                    acc[item._id] = item.count;
                    return acc;
                }, {}),
                byPriority: byPriority.reduce((acc, item) => {
                    acc[item._id] = item.count;
                    return acc;
                }, {}),
                avgResolutionTime,
                topLocations
            }
        });
    } catch (error) {
        next(error);
    }
});

// @route   GET /api/analytics/trends
// @desc    Get trend data for last N days
// @access  Private (Admin)
router.get('/trends', async (req, res, next) => {
    try {
        const days = parseInt(req.query.days) || 7;
        const trends = [];
        const now = new Date();

        for (let i = days - 1; i >= 0; i--) {
            const date = new Date(now);
            date.setDate(date.getDate() - i);
            date.setHours(0, 0, 0, 0);

            const nextDate = new Date(date);
            nextDate.setDate(nextDate.getDate() + 1);

            const count = await Complaint.countDocuments({
                createdAt: { $gte: date, $lt: nextDate }
            });

            trends.push({
                date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                count
            });
        }

        res.json({
            success: true,
            trends
        });
    } catch (error) {
        next(error);
    }
});

// @route   GET /api/analytics/department-performance
// @desc    Get department performance metrics
// @access  Private (Admin)
router.get('/department-performance', async (req, res, next) => {
    try {
        const departments = await Complaint.aggregate([
            {
                $group: {
                    _id: '$department',
                    total: { $sum: 1 },
                    resolved: {
                        $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] }
                    },
                    inProgress: {
                        $sum: { $cond: [{ $eq: ['$status', 'progress'] }, 1, 0] }
                    },
                    submitted: {
                        $sum: { $cond: [{ $eq: ['$status', 'submitted'] }, 1, 0] }
                    }
                }
            },
            {
                $project: {
                    name: '$_id',
                    total: 1,
                    resolved: 1,
                    inProgress: 1,
                    submitted: 1,
                    resolutionRate: {
                        $cond: [
                            { $gt: ['$total', 0] },
                            { $multiply: [{ $divide: ['$resolved', '$total'] }, 100] },
                            0
                        ]
                    },
                    _id: 0
                }
            }
        ]);

        res.json({
            success: true,
            departments
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
