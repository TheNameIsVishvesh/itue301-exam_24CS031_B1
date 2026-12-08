const express = require('express');
const mongoose = require('mongoose');
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const parcelEvents = require('../events/parcelEvents');

const router = express.Router();

const NEXT_STATUS_MAP = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
};

function generateTrackingId() {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `SP${Date.now()}${randomDigits}`;
}

async function findParcelByIdOrTracking(idParam) {
  if (mongoose.Types.ObjectId.isValid(idParam)) {
    const byId = await Parcel.findById(idParam);
    if (byId) return byId;
  }
  return Parcel.findOne({ trackingId: idParam });
}

// POST /api/v1/parcels
router.post('/', authGuard, validateParcel, async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    if (!originHubId) {
      return res.status(400).json({
        success: false,
        message: 'originHubId is required.',
      });
    }

    const hub = await Hub.findById(originHubId);
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Origin hub does not exist.',
      });
    }

    if (!hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'Selected origin hub is currently not operational.',
      });
    }

    // Backend-authoritative charge calculation
    const numericWeight = Number(weightKg);
    const baseCharge = 50 + 20 * numericWeight;
    const charge = Math.round(
      serviceType === 'express' ? baseCharge * 1.5 : baseCharge
    );

    const parcel = await Parcel.create({
      trackingId: generateTrackingId(),
      customerId: req.user.id,
      originHubId: hub._id,
      destinationCity: destinationCity.trim(),
      weightKg: numericWeight,
      serviceType,
      charge,
      status: 'booked',
    });

    const customer = await Customer.findById(req.user.id)
      .select('email')
      .lean();

    // Emit asynchronous notification event without awaiting it
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      email: customer?.email || 'customer@swiftparcel.local',
    });

    return res.status(201).json({
      success: true,
      parcel,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/parcels/my
router.get('/my', authGuard, async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .populate('originHubId', 'name city')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      parcels,
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/parcels/:id/cancel
router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const parcel = await findParcelByIdOrTracking(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    if (
      parcel.customerId.toString() !== req.user.id &&
      !['agent', 'admin'].includes(req.user.role)
    ) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to cancel this parcel.',
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel parcel with status "${parcel.status}". Only booked parcels can be cancelled.`,
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/parcels/:id/status
router.patch(
  '/:id/status',
  authGuard,
  authorize('agent', 'admin'),
  async (req, res, next) => {
    try {
      const { status: targetStatus } = req.body;
      const parcel = await findParcelByIdOrTracking(req.params.id);

      if (!parcel) {
        return res.status(404).json({
          success: false,
          message: 'Parcel not found.',
        });
      }

      const expectedNext = NEXT_STATUS_MAP[parcel.status];
      if (!expectedNext || targetStatus !== expectedNext) {
        return res.status(400).json({
          success: false,
          message: `Invalid status transition from "${parcel.status}" to "${targetStatus}".`,
        });
      }

      parcel.status = targetStatus;
      await parcel.save();

      return res.status(200).json({
        success: true,
        parcel,
      });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
