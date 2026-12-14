// Owner: #5 -- Message routes (Contact form)
// POST /api/messages -> 201 + the new message
// Errors: 400 (missing / wrong data)

const express = require('express');
const Message = require('../models/Message');

const router = express.Router();

const FIELDS = ['fullName', 'email', 'phone', 'subject', 'message'];

router.post('/', async function (req, res) {
  const body = req.body || {};
  const data = {};
  FIELDS.forEach(function (f) {
    if (body[f] !== undefined) data[f] = body[f];
  });

  const message = await Message.create(data);   // ValidationError -> 400 in server.js
  res.status(201).json(message);
});

module.exports = router;
