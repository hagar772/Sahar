/* Owner: #5 -- Booking model (second collection: created by the visitor) */
const mongoose = require('mongoose');
const { PACKAGES } = require('../data');

const PACKAGE_NAMES = Object.keys(PACKAGES);

const bookingSchema = new mongoose.Schema({
    fullName: { type: String, required: [true, 'fullName is required'], trim: true },
    email: {
        type: String,
        required: [true, 'email is required'],
        trim: true,
        match: [/^\S+@\S+\.\S+$/, 'email is not valid'],
    },
    phone: {
        type: String,
        required: [true, 'phone is required'],
        trim: true,
        match: [/^[0-9+\-\s()]{7,20}$/, 'phone is not valid'],
    },
    date: { type: Date, required: [true, 'date is required'] },
    guests: {
        type: Number,
        default: 1,
        min: [1, 'guests must be at least 1'],
        max: [12, 'guests cannot be more than 12'],
        validate: { validator: Number.isInteger, message: 'guests must be a whole number' },
    },
    destination: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Destination',
        required: [true, 'destination is required'],
    },
    package: {
        type: String,
        required: [true, 'package is required'],
        enum: { values: PACKAGE_NAMES, message: 'package must be one of: ' + PACKAGE_NAMES.join(', ') },
    },
    notes: { type: String, trim: true, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);
