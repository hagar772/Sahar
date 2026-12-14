// Owner: #5 -- Booking routes
// GET  /api/bookings  -> array (newest first)
// POST /api/bookings  -> 201 + the new booking
// Errors: 400 (missing / wrong data, wrong destination id), 404 (destination not found)

const express = require('express');
const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Destination = require('../models/Destination');

const router = express.Router();

// only these fields can be sent by the visitor
const FIELDS = ['fullName', 'email', 'phone', 'date', 'guests', 'destination', 'package', 'notes'];

router.get('/', async function (req, res) {
  const bookings = await Booking.find().sort({ createdAt: -1 });
  res.json(bookings);
});

router.post('/', async function (req, res) {
  const body = req.body || {};   // Express 5: req.body is undefined if nothing was sent
  const data = {};
  FIELDS.forEach(function (f) {
    if (body[f] !== undefined) data[f] = body[f];
  });

  // destination: must be sent, must be a valid id, must exist
  if (data.destination === undefined || data.destination === '') {
    return res.status(400).json({ error: 'destination is required' });
  }
  if (typeof data.destination !== 'string' || !mongoose.isValidObjectId(data.destination)) {
    return res.status(400).json({ error: 'Invalid destination id' });
  }
  const destination = await Destination.findById(data.destination);
  if (!destination) {
    return res.status(404).json({ error: 'Destination not found' });
  }

  // package: taken from the destination if not sent; must match it if sent
  if (data.package === undefined || data.package === '') {
    data.package = destination.package;
  } else if (data.package !== destination.package) {
    return res.status(400).json({
      error: 'package does not match the destination (it is ' + destination.package + ')',
    });
  }

  // validation errors (ValidationError / CastError) go to the 400 handler in server.js
  const booking = await Booking.create(data);
  res.status(201).json(booking);
});

module.exports = router;
