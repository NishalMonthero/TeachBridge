
const mongoose = require('mongoose');

const salarySchema = new mongoose.Schema({

    teacherId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    month: {
        type: String,
        required: true
    },

    year: {
        type: Number,
        required: true
    },

    basicSalary: {
        type: Number,
        required: true,
        min: 0
    },

    allowances: {
        type: Number,
        default: 0,
        min: 0
    },

    attendanceDeduction: {
        type: Number,
        default: 0,
        min: 0
    },

    otherDeductions: {
        type: Number,
        default: 0,
        min: 0
    },

    sessionPayment: {
        type: Number,
        default: 0,
        min: 0
    },

    netSalary: {
        type: Number,
        required: true,
        min: 0
    },

    paymentStatus: {
        type: String,
        enum: ['Pending', 'Paid'],
        default: 'Pending'
    },

    paymentDate: {
        type: Date,
        default: null
    }

}, { timestamps: true });

module.exports = mongoose.model('Salary', salarySchema);
