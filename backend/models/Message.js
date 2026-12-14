/* Owner: #5 -- Message model (Contact form) */
const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    fullName: { type: String, required: [true, 'fullName is required'], trim: true },
    email: {
        type: String,
        required: [true, 'email is required'],
        trim: true,
        match: [/^\S+@\S+\.\S+$/, 'email is not valid'],
    },
    phone: {
        type: String,
        trim: true,
        default: '',
        match: [/^$|^[0-9+\-\s()]{7,20}$/, 'phone is not valid'],
    },
    subject: { type: String, required: [true, 'subject is required'], trim: true },
    message: { type: String, required: [true, 'message is required'], trim: true },
}, { timestamps: true });

module.exports = mongoose.model('Message', messageSchema);
