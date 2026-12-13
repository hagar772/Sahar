/* Owner: P2 -- Destination model (main collection) */
const mongoose = require('mongoose');
const { PACKAGES } = require('../data');

const PACKAGE_NAMES = Object.keys(PACKAGES);

const destinationSchema = new mongoose.Schema({
    title: { type: String, required: [true, 'title is required'], trim: true },
    description: { type: String, required: [true, 'description is required'], trim: true },
    category: {
        type: String,
        required: [true, 'category is required'],
        enum: { values: ['desert', 'oasis'], message: 'category must be desert or oasis' },
    },
    // EGP per person
    price: { type: Number, required: [true, 'price is required'], min: [0, 'price cannot be negative'] },
    // number of nights
    duration: { type: Number, required: [true, 'duration is required'], min: [1, 'duration must be at least 1 night'] },
    package: {
        type: String,
        required: [true, 'package is required'],
        enum: { values: PACKAGE_NAMES, message: 'package must be one of: ' + PACKAGE_NAMES.join(', ') },
    },
    image: {
        type: String,
        match: [/^\//, 'image must start with / (example: /images/destinations/siwa.jpg)'],
    },
    includes: { type: [String], default: [] },
    featured: { type: Boolean, default: false },
});

// price and duration must be the ones of the chosen package
// (runs on save() / create() / insertMany)
destinationSchema.pre('validate', function () {
    const pkg = PACKAGES[this.package];
    if (pkg) {
        if (this.price !== undefined && this.price !== pkg.price) {
            this.invalidate('price', this.package + ' costs ' + pkg.price + ' EGP');
        }
        if (this.duration !== undefined && this.duration !== pkg.duration) {
            this.invalidate('duration', this.package + ' lasts ' + pkg.duration + ' night(s)');
        }
    }
});

module.exports = mongoose.model('Destination', destinationSchema);