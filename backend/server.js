// server.js -- the server. Run it with: npm run dev

const path = require('path');
const express = require('express');
const mongoose = require('mongoose');

// read MONGO_URI and PORT from the .env file (in the main folder)
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());   // lets us read the JSON sent by the browser

// 1) wrong id -> 400 (runs before any /api/destinations/:id route)
app.use('/api/destinations/:id', function (req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid id' });
  }
  next();
});

// 2) the routes
app.use('/api/destinations', require('./routes/destinations'));
// #5: remove the // below when routes/bookings.js and routes/messages.js exist
// app.use('/api/bookings', require('./routes/bookings'));
// app.use('/api/messages', require('./routes/messages'));

// 3) the website: "/" opens frontend/index.html
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// 4) errors: wrong data -> 400, anything else -> 500
app.use(function (err, req, res, next) {
  if (err.name === 'ValidationError' || err.name === 'CastError' || err.status === 400) {
    return res.status(400).json({ error: err.message });
  }
  res.status(500).json({ error: 'Server error' });
});

// 5) connect to MongoDB, then start the server
mongoose.connect(process.env.MONGO_URI)
  .then(function () {
    app.listen(PORT, function () {
      console.log('Server running on http://localhost:' + PORT);
    });
  })
  .catch(function (err) {
    console.log('Could not connect to MongoDB: ' + err.message);
  });
