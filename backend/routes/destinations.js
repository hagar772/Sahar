// Destination routes. #3 writes the two GET routes, #4 writes POST / PUT / DELETE.
// Until then, each route answers 501 ("not ready yet").

const express = require('express');
const router = express.Router();

// ----- #3 -----
router.get('/', function (req, res) {          // GET /api/destinations
  res.status(501).json({ error: 'Not implemented yet' });
});
router.get('/:id', function (req, res) {       // GET /api/destinations/:id
  res.status(501).json({ error: 'Not implemented yet' });
});

// ----- #4 -----
router.post('/', function (req, res) {        // POST /api/destinations
  res.status(501).json({ error: 'Not implemented yet' });
});
router.put('/:id', function (req, res) {      // PUT /api/destinations/:id
  res.status(501).json({ error: 'Not implemented yet' });
});
router.delete('/:id', function (req, res) {   // DELETE /api/destinations/:id
  res.status(501).json({ error: 'Not implemented yet' });
});

module.exports = router;
