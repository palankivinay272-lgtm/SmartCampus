const express = require('express');
const { body, validationResult } = require('express-validator');
const Complaint = require('../models/Complaint');
const { authMiddleware, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// @route   POST /api/complaints
// @desc    Create a new complaint
// @access  Private (Student)
router.post('/', [
    body('description').trim().isLength({ min: 10 }).withMessage('Description must be at least 10 characters'),
    body('location').trim().notEmpty().withMessage('Location is required'),
    body('category').isIn(['electrical', 'plumbing', 'network', 'hostel', 'academic']).withMessage('Invalid category'),
    body('priority').optional().isIn(['low', 'normal', 'urgent']).withMessage('Invalid priority'),
    body('department').trim().notEmpty().withMessage('Department is required')
], async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { description, location, category, priority, department, attachments } = req.body;

        const complaint = await Complaint.create({
            user: req.user._id,
            description,
            location,
            category,
            priority: priority || 'normal',
            department,
            attachments: attachments || []
        });

        // Populate user details
        await complaint.populate('user', 'name email rollNo department');

        res.status(201).json({
            success: true,
            message: 'Complaint created successfully',
            complaint
        });
    } catch (error) {
        next(error);
    }
});

// @route   GET /api/complaints
// @desc    Get all complaints (admin) or user's complaints (student)
// @access  Private
router.get('/', async (req, res, next) => {
    try {
        const { status, category, priority } = req.query;

        let query = {};

        // Students can only see their own complaints
        if (req.user.role === 'student') {
            query.user = req.user._id;
        }

        // Apply filters
        if (status) query.status = status;
        if (category) query.category = category;
        if (priority) query.priority = priority;

        const complaints = await Complaint.find(query)
            .populate('user', 'name email rollNo department')
            .populate('resolvedBy', 'name')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: complaints.length,
            complaints
        });
    } catch (error) {
        next(error);
    }
});

// @route   GET /api/complaints/:id
// @desc    Get complaint by ID
// @access  Private
router.get('/:id', async (req, res, next) => {
    try {
        const complaint = await Complaint.findById(req.params.id)
            .populate('user', 'name email rollNo department')
            .populate('resolvedBy', 'name');

        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: 'Complaint not found'
            });
        }

        // Students can only view their own complaints
        if (req.user.role === 'student' && complaint.user._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        res.json({
            success: true,
            complaint
        });
    } catch (error) {
        next(error);
    }
});

// @route   PATCH /api/complaints/:id/status
// @desc    Update complaint status
// @access  Private (Admin)
router.patch('/:id/status', authorize('admin'), [
    body('status').isIn(['submitted', 'progress', 'resolved']).withMessage('Invalid status'),
    body('resolutionNote').optional().trim()
], async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { status, resolutionNote } = req.body;

        const complaint = await Complaint.findById(req.params.id);

        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: 'Complaint not found'
            });
        }

        const oldStatus = complaint.status;
        complaint.status = status;

        if (status === 'resolved' && oldStatus !== 'resolved') {
            complaint.resolvedAt = new Date();
            complaint.resolvedBy = req.user._id;
            if (resolutionNote) {
                complaint.resolutionNote = resolutionNote;
            }
        }

        if (oldStatus === 'resolved' && status !== 'resolved') {
            complaint.resolvedAt = undefined;
            complaint.resolvedBy = undefined;
            complaint.resolutionNote = undefined;
        }

        await complaint.save();
        await complaint.populate('user', 'name email rollNo department');
        await complaint.populate('resolvedBy', 'name');

        res.json({
            success: true,
            message: 'Complaint status updated successfully',
            complaint
        });
    } catch (error) {
        next(error);
    }
});

// @route   DELETE /api/complaints/:id
// @desc    Delete complaint
// @access  Private (Admin)
router.delete('/:id', authorize('admin'), async (req, res, next) => {
    try {
        const complaint = await Complaint.findByIdAndDelete(req.params.id);

        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: 'Complaint not found'
            });
        }

        res.json({
            success: true,
            message: 'Complaint deleted successfully'
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
