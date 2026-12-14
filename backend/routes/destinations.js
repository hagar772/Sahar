const express = require('express');
const router = express.Router();
const Destination = require('../models/Destination');

const CATEGORIES = ['desert', 'oasis'];
const ID_RE = /^[0-9a-fA-F]{24}$/;
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');


router.get('/', async (req, res) => {
  try {
    const { category, featured, search } = req.query;
    const filter = {};

    if (category !== undefined) {
      if (!CATEGORIES.includes(category)) {
        return res.status(400).json({ error: 'category must be "desert" or "oasis"' });
      }
      filter.category = category;
    }

    if (featured === 'true') filter.featured = true;
    else if (featured === 'false') filter.featured = false;

    if (search !== undefined) {
      if (typeof search !== 'string' || search.length > 100) {
        return res.status(400).json({ error: 'search must be a text of up to 100 characters' });
      }
      const term = search.trim();
      if (term) filter.title = { $regex: escapeRegex(term), $options: 'i' };
    }

    const items = await Destination.find(filter).sort({ _id: 1 }).lean();
    res.json(items);
  } catch (err) {
    console.error('GET /api/destinations failed:', err);
    res.status(500).json({ error: 'Server error while loading destinations' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    if (!ID_RE.test(req.params.id)) {
      return res.status(400).json({ error: 'Invalid destination id' });
    }
    const destination = await Destination.findById(req.params.id).lean();
    if (!destination) {
      return res.status(404).json({ error: 'Destination not found' });
    }
    res.json(destination);
  } catch (err) {
    console.error('GET /api/destinations/:id failed:', err);
    res.status(500).json({ error: 'Server error while loading the destination' });
  }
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
