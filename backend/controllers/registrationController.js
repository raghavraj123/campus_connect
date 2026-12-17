import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import { findClashingEvents } from '../utils/clashDetector.js';
import { formatEventWithSeats } from '../utils/seatTracker.js';
import { isValidObjectId } from '../utils/validators.js';

export async function checkRegistrationClash(req, res, next) {
  try {
    const { eventId } = req.body;
    if (!isValidObjectId(eventId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID.',
      });
    }

    const targetEvent = await Event.findById(eventId).lean();
    if (!targetEvent) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      });
    }

    const activeRegistrations = await Registration.find({
      userId: req.user._id,
      registrationStatus: 'registered',
    })
      .populate('eventId')
      .lean();

    const conflicts = findClashingEvents(targetEvent, activeRegistrations);

    return res.status(200).json({
      success: true,
      hasClash: conflicts.length > 0,
      conflicts,
    });
  } catch (error) {
    return next(error);
  }
}

export async function createRegistration(req, res, next) {
  try {
    const { eventId, acknowledgeClash = false } = req.body;
    if (!isValidObjectId(eventId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID.',
      });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      });
    }

    if (event.status !== 'published') {
      return res.status(400).json({
        success: false,
        message:
          event.status === 'cancelled'
            ? 'This event has been cancelled and is no longer accepting registrations.'
            : 'This event is not open for registration.',
      });
    }

    const now = Date.now();
    if (now > new Date(event.registrationDeadline).getTime()) {
      return res.status(400).json({
        success: false,
        message: 'The registration deadline for this event has passed.',
      });
    }

    if (now >= new Date(event.startTime).getTime()) {
      return res.status(400).json({
        success: false,
        message: 'Registration is closed because the event has already started or ended.',
      });
    }

    const existingRegistration = await Registration.findOne({
      userId: req.user._id,
      eventId: event._id,
    });

    if (existingRegistration && existingRegistration.registrationStatus === 'registered') {
      return res.status(409).json({
        success: false,
        message: 'You are already registered for this event.',
      });
    }

    // Backend schedule conflict verification
    const activeRegistrations = await Registration.find({
      userId: req.user._id,
      registrationStatus: 'registered',
    })
      .populate('eventId')
      .lean();

    const conflicts = findClashingEvents(event, activeRegistrations);
    if (conflicts.length > 0 && !acknowledgeClash) {
      return res.status(409).json({
        success: false,
        clashDetected: true,
        conflicts,
        message: 'Schedule conflict detected with an existing registered event.',
      });
    }

    // Atomically reserve 1 seat only if registeredCount < maxParticipants
    const reservedEvent = await Event.findOneAndUpdate(
      {
        _id: event._id,
        status: 'published',
        $expr: { $lt: ['$registeredCount', '$maxParticipants'] },
      },
      { $inc: { registeredCount: 1 } },
      { new: true }
    );

    if (!reservedEvent) {
      return res.status(409).json({
        success: false,
        message: 'Sorry, this event is full and has no remaining seats.',
      });
    }

    let registration;
    try {
      if (existingRegistration && existingRegistration.registrationStatus === 'cancelled') {
        existingRegistration.registrationStatus = 'registered';
        existingRegistration.registrationDate = new Date();
        existingRegistration.attendanceStatus = 'pending';
        existingRegistration.pointsAwarded = 0;
        registration = await existingRegistration.save();
      } else {
        registration = await Registration.create({
          userId: req.user._id,
          eventId: event._id,
          registrationDate: new Date(),
          registrationStatus: 'registered',
          attendanceStatus: 'pending',
          pointsAwarded: 0,
        });
      }
    } catch (createError) {
      // Roll back the reserved seat if creating/updating registration fails
      await Event.findOneAndUpdate(
        { _id: event._id, registeredCount: { $gt: 0 } },
        { $inc: { registeredCount: -1 } }
      );
      if (createError.code === 11000) {
        return res.status(409).json({
          success: false,
          message: 'You are already registered for this event.',
        });
      }
      throw createError;
    }

    const populated = await Registration.findById(registration._id).populate('eventId').lean();

    return res.status(201).json({
      success: true,
      message: 'Successfully registered for the event!',
      registration: populated,
      event: formatEventWithSeats(reservedEvent),
    });
  } catch (error) {
    return next(error);
  }
}

export async function getMyRegistrations(req, res, next) {
  try {
    const registrations = await Registration.find({ userId: req.user._id })
      .populate('eventId')
      .sort({ registrationDate: -1 })
      .lean();

    const formatted = registrations
      .filter((reg) => Boolean(reg.eventId))
      .map((reg) => ({
        ...reg,
        event: formatEventWithSeats(reg.eventId),
      }));

    return res.status(200).json({
      success: true,
      count: formatted.length,
      registrations: formatted,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getRegistrationById(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid registration ID.',
      });
    }

    const registration = await Registration.findById(id)
      .populate('eventId')
      .populate('userId', '-passwordHash')
      .lean();

    if (!registration) {
      return res.status(404).json({
        success: false,
        message: 'Registration not found.',
      });
    }

    const ownerId = String(registration.userId?._id || registration.userId);
    if (ownerId !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied.',
      });
    }

    return res.status(200).json({
      success: true,
      registration,
    });
  } catch (error) {
    return next(error);
  }
}

export async function cancelRegistration(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid registration ID.',
      });
    }

    const registration = await Registration.findById(id).populate('eventId');
    if (!registration) {
      return res.status(404).json({
        success: false,
        message: 'Registration not found.',
      });
    }

    if (
      String(registration.userId) !== String(req.user._id) &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to cancel this registration.',
      });
    }

    if (registration.registrationStatus === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'This registration is already cancelled.',
      });
    }

    if (
      registration.eventId &&
      Date.now() >= new Date(registration.eventId.startTime).getTime() &&
      req.user.role !== 'admin'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Registrations cannot be cancelled after the event has started.',
      });
    }

    const updated = await Registration.findOneAndUpdate(
      { _id: id, registrationStatus: 'registered' },
      { $set: { registrationStatus: 'cancelled' } },
      { new: true }
    ).populate('eventId');

    if (updated && updated.eventId) {
      await Event.findOneAndUpdate(
        { _id: updated.eventId._id, registeredCount: { $gt: 0 } },
        { $inc: { registeredCount: -1 } }
      );
    }

    return res.status(200).json({
      success: true,
      message: 'Registration cancelled successfully.',
      registration: updated,
    });
  } catch (error) {
    return next(error);
  }
}

