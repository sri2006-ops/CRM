const mongoose = require('mongoose');

const followupSchema = new mongoose.Schema({
    leadId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Lead',
        required: true
    },
    salespersonId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    followUpDate: {
        type: Date,
        required: true
    },
    comments: {
        type: String,
        trim: true
    },
    reminderStatus: {
        type: String,
        enum: ['PENDING', 'COMPLETED', 'MISSED'],
        default: 'PENDING'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Followup', followupSchema);
