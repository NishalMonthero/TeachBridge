
const mongoose = require('mongoose');

const timetableSchema = new mongoose.Schema({
    teacherId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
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
    room: {
        type: String,
        default: ''
    }
});

module.exports = mongoose.model('Timetable', timetableSchema);
