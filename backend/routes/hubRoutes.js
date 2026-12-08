const express = require('express');
const Hub = require('../models/Hub');
const cache = require('../config/cache');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();
const HUBS_CACHE_KEY = 'hubs:all';

// GET /api/v1/hubs
router.get('/', async (req, res, next) => {
  try {
    const cachedHubs = cache.get(HUBS_CACHE_KEY);
    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        hubs: cachedHubs,
      });
    }

    const hubs = await Hub.find().sort({ city: 1, name: 1 }).lean();
    cache.set(HUBS_CACHE_KEY, hubs);

    res.set('X-Cache', 'MISS');
    return res.status(200).json({
      success: true,
      hubs,
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/hubs/:id
router.patch(
  '/:id',
  authGuard,
  authorize('agent', 'admin'),
  async (req, res, next) => {
    try {
      const updates = {};
      const allowedFields = ['name', 'city', 'pincode', 'isOperational'];
      for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
          updates[field] = req.body[field];
        }
      }

      const hub = await Hub.findByIdAndUpdate(req.params.id, updates, {
        new: true,
        runValidators: true,
      });

      if (!hub) {
        return res.status(404).json({
          success: false,
          message: 'Hub not found.',
        });
      }

      // Invalidate hubs cache on update
      cache.del(HUBS_CACHE_KEY);

      return res.status(200).json({
        success: true,
        hub,
      });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
