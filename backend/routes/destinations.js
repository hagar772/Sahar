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


// POST / PUT / DELETE

const { PACKAGES } = require('../data');

const WRITE_FIELDS = [
  'title',
  'description',
  'category',
  'price',
  'duration',
  'package',
  'image',
  'includes',
  'featured'
];

// Pick only the fields allowed by the API contract
function pickFields(body) {
  const data = {};

  WRITE_FIELDS.forEach(function (field) {
    if (body[field] !== undefined) {
      data[field] = body[field];
    }
  });

  return data;
}

// Validate request body
function isValidBody(body) {
  return body !== null &&
    typeof body === 'object' &&
    !Array.isArray(body);
}

// Return a clear validation error
function getValidationMessage(err) {
  if (err.name === 'ValidationError') {
    return Object.values(err.errors)
      .map(function (item) {
        return item.message;
      })
      .join(', ');
  }

  return err.message;
}

// POST /api/destinations
router.post('/', async function (req, res) {
  try {
    if (!isValidBody(req.body)) {
      return res.status(400).json({
        error: 'Request body must be a valid object'
      });
    }

    const data = pickFields(req.body);
    if (
      (!Array.isArray(data.includes) || data.includes.length === 0) &&
      PACKAGES[data.package]
    ) {
      data.includes = PACKAGES[data.package].includes.slice();
    }

    const created = await Destination.create(data);

    return res.status(201).json(created);

  } catch (err) {
    console.error('POST /api/destinations failed:', err);

    if (
      err.name === 'ValidationError' ||
      err.name === 'CastError'
    ) {
      return res.status(400).json({
        error: getValidationMessage(err)
      });
    }

    return res.status(500).json({
      error: 'Server error while creating destination'
    });
  }
});

// PUT /api/destinations/:id
router.put('/:id', async function (req, res) {
  try {
    if (!ID_RE.test(req.params.id)) {
      return res.status(400).json({ error: 'Invalid destination id' });
    }

    if (!isValidBody(req.body)) {
      return res.status(400).json({ error: 'Invalid request body' });
    }

    const data = pickFields(req.body);

    if (Object.keys(data).length === 0) {
      return res.status(400).json({ error: 'No valid fields provided' });
    }

    const destination = await Destination.findById(req.params.id);

    if (!destination) {
      return res.status(404).json({ error: 'Destination not found' });
    }

    destination.set(data);

    // Run document validation, including the package price/duration rules.
    await destination.validate();

    // Update with Mongoose validators enabled.
    const updated = await Destination.findByIdAndUpdate(
      req.params.id,
      { $set: data },
      { new: true, runValidators: true }
    );

    return res.json(updated);

  } catch (err) {
    console.error('PUT /api/destinations/:id failed:', err);

    if (err.name === 'ValidationError' || err.name === 'CastError') {
      return res.status(400).json({ error: getValidationMessage(err) });
    }

    return res.status(500).json({ error: 'Server error while updating destination' });
  }
});

// DELETE /api/destinations/:id
router.delete('/:id', async function (req, res) {
  try {
    if (!ID_RE.test(req.params.id)) {
      return res.status(400).json({
        error: 'Invalid destination id'
      });
    }

    const deleted = await Destination.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        error: 'Destination not found'
      });
    }

    return res.json({
      message: 'Destination deleted',
      id: deleted._id
    });

  } catch (err) {
    console.error('DELETE /api/destinations/:id failed:', err);

    return res.status(500).json({
      error: 'Server error while deleting destination'
    });
  }
});

module.exports = router;
