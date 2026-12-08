
const mongoose = require('mongoose');

const classExchangeSchema = new mongoose.Schema({
    teacherId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    exchangeTeacherId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    date: {
        type: String,
        required: true
    },

    day: {
        type: String,
        required: true
    },

    startTime: {
        type: String,
        required: true
    },

    endTime: {
        type: String,
        required: true
    },

    subject: {
        type: String,
        required: true
    },

    className: {
        type: String,
        required: true
    },

    reason: {
        type: String,
        required: true
    },

    status: {
        type: String,
        enum: ['Pending', 'Accepted', 'Rejected'],
        default: 'Pending'
    },

    requestedAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('ClassExchange', classExchangeSchema);
