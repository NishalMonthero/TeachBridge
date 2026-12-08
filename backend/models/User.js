
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },

    password: {
        type: String,
        required: true
    },

    role: {
        type: String,
        enum: ['teacher', 'hod', 'admin'],
        required: true
    },

    phone: {
        type: String,
        default: ''
    },

    address: {
        type: String,
        default: ''
    },

    qualification: {
        type: String,
        default: ''
    },

    profilePhoto: {
        type: String,
        default: ''
    }

}, { timestamps: true });

const User = mongoose.model('User', userSchema);

module.exports = User;
