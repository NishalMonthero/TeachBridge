
const mongoose = require('mongoose');

const studentAttendanceSchema = new mongoose.Schema({

    teacherId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    className: {
        type: String,
        required: true
    },

    subject: {
        type: String,
        required: true
    },

    date: {
        type: String,
        required: true
    },

    students: [
        {
            studentName: {
                type: String,
                required: true
            },

            rollNo: {
                type: String,
                required: true
            },

            status: {
                type: String,
                enum: ['Present', 'Absent'],
                required: true
            }
        }
    ]

}, { timestamps: true });

studentAttendanceSchema.index(
    { teacherId: 1, className: 1, subject: 1, date: 1 },
    { unique: true }
);

module.exports = mongoose.model(
    'StudentAttendance',
    studentAttendanceSchema
);
