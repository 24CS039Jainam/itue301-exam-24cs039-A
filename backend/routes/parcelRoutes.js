const express = require('express');
const crypto = require('crypto');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const Customer = require('../models/Customer');
const parcelEvents = require('../events/parcelEvents');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');

const router = express.Router();

const ALLOWED_NEXT_STATUS = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
};

// POST /api/v1/parcels — customer only
router.post('/', authGuard, authorize('customer'), validateParcel, async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    const hub = await Hub.findById(originHubId);
    if (!hub || !hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'Selected origin hub does not exist or is not operational.',
      });
    }

    const numericWeight = Number(weightKg);
    const resolvedService = serviceType === 'express' ? 'express' : 'standard';
    const charge = Math.round(
      (50 + 20 * numericWeight) * (resolvedService === 'express' ? 1.5 : 1)
    );

    const trackingId = `SP-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId,
      destinationCity: destinationCity.trim(),
      weightKg: numericWeight,
      serviceType: resolvedService,
      charge,
      status: 'booked',
    });

    const customer = await Customer.findById(req.user.id).select('email');
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      email: customer?.email,
    });

    return res.status(201).json({
      success: true,
      parcel,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/parcels/my — customer only
router.get('/my', authGuard, authorize('customer'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

    return res.status(200).json({
      success: true,
      parcels,
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/parcels/:id/cancel — authenticated owner only
router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to cancel this parcel.',
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: 'Only booked parcels can be cancelled.',
      });
    }

    const updatedParcel = await Parcel.findOneAndUpdate(
      { _id: req.params.id, customerId: req.user.id, status: 'booked' },
      { $set: { status: 'cancelled' } },
      { new: true }
    );

    if (!updatedParcel) {
      return res.status(400).json({
        success: false,
        message: 'Parcel could not be cancelled due to a concurrent status change.',
      });
    }

    return res.status(200).json({
      success: true,
      parcel: updatedParcel,
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/parcels/:id/status — agent only
router.patch('/:id/status', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const { status: nextStatus } = req.body;

    if (!nextStatus) {
      return res.status(400).json({
        success: false,
        message: 'Next status is required.',
      });
    }

    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    const expectedNext = ALLOWED_NEXT_STATUS[parcel.status];
    if (!expectedNext || expectedNext !== nextStatus) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from '${parcel.status}' to '${nextStatus}'.`,
      });
    }

    const updatedParcel = await Parcel.findOneAndUpdate(
      { _id: req.params.id, status: parcel.status },
      { $set: { status: nextStatus } },
      { new: true }
    );

    if (!updatedParcel) {
      return res.status(400).json({
        success: false,
        message: 'Status update failed due to a concurrent update.',
      });
    }

    return res.status(200).json({
      success: true,
      parcel: updatedParcel,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
