const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
    complaintId: {
        type: String,
        required: true,
        unique: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    description: {
        type: String,
        required: [true, 'Description is required'],
        trim: true,
        minlength: 10
    },
    location: {
        type: String,
        required: [true, 'Location is required'],
        trim: true
    },
    category: {
        type: String,
        required: true,
        enum: ['electrical', 'plumbing', 'network', 'hostel', 'academic']
    },
    priority: {
        type: String,
        required: true,
        enum: ['low', 'normal', 'urgent'],
        default: 'normal'
    },
    department: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['submitted', 'progress', 'resolved'],
        default: 'submitted'
    },
    attachments: [{
        name: String,
        type: String,
        size: Number,
        data: String, // Base64 encoded file data
        timestamp: Number
    }],
    resolvedAt: {
        type: Date
    },
    resolvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    resolutionNote: {
        type: String,
        trim: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Generate complaint ID before saving
complaintSchema.pre('save', async function (next) {
    if (!this.complaintId) {
        const count = await mongoose.model('Complaint').countDocuments();
        this.complaintId = 'CMP' + String(count + 1).padStart(3, '0');
    }
    this.updatedAt = Date.now();
    next();
});

// Index for faster queries
complaintSchema.index({ user: 1, status: 1 });
complaintSchema.index({ category: 1, status: 1 });
complaintSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Complaint', complaintSchema);
