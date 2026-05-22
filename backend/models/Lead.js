const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema({
    customerName: {
        type: String,
        required: [true, 'Customer name is required'],
        trim: true
    },
    email: {
        type: String,
        lowercase: true,
        trim: true
    },
    phone: {
        type: String,
        trim: true
    },
    company: {
        type: String,
        trim: true
    },
    source: {
        type: String,
        default: 'Website'
    },
    status: {
        type: String,
        enum: [
            'NEW', 
            'CONTACTED', 
            'INTERESTED', 
            'MEETING_SCHEDULED', 
            'PROPOSAL_SENT', 
            'FOLLOW_UP', 
            'CONVERTED', 
            'REJECTED'
        ],
        default: 'NEW'
    },
    priority: {
        type: String,
        enum: ['LOW', 'MEDIUM', 'HIGH'],
        default: 'MEDIUM'
    },
    budget: {
        type: Number
    },
    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    assignedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    deadline: {
        type: Date
    },
    requirementdocumentlink: {
        type: String,
        trim: true
    },
    requirementsDocument: {
        fileName: String,
        fileType: String,
        fileData: String // base64 encoded
    },
    requirementsLink: {
        type: String,
        trim: true
    },
    notes: [{
        text: String,
        date: { type: Date, default: Date.now },
        author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
    }],
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

module.exports = mongoose.model('Lead', leadSchema);
