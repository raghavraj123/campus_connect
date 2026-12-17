import Event, { EVENT_CATEGORIES, EVENT_STATUSES } from '../models/Event.js';
import Registration from '../models/Registration.js';
import User from '../models/User.js';
import { formatEventWithSeats } from '../utils/seatTracker.js';
import { isValidObjectId, validateEventPayload } from '../utils/validators.js';

export async function getEvents(req, res, next) {
  try {
    const {
      search = '',
      category = '',
      dateFilter = '',
      availability = '',
      sort = 'upcoming',
      featured = '',
      limit = '',
    } = req.query;

    const query = {};

    // Public discovery hides draft events
    if (dateFilter === 'past') {
      query.status = { $in: ['published', 'completed'] };
    } else {
      query.status = 'published';
    }

    if (category && category !== 'All' && EVENT_CATEGORIES.includes(category)) {
      query.category = category;
    }

    if (featured === 'true') {
      query.featured = true;
    }

    const now = new Date();
    if (dateFilter === 'upcoming') {
      query.endTime = { $gte: now };
    } else if (dateFilter === 'today') {
      const startOfDay = new Date(now);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(now);
      endOfDay.setHours(23, 59, 59, 999);
      query.startTime = { $gte: startOfDay, $lte: endOfDay };
    } else if (dateFilter === 'week') {
      const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      query.startTime = { $gte: now, $lte: nextWeek };
    } else if (dateFilter === 'month') {
      const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      query.startTime = { $gte: now, $lte: nextMonth };
    } else if (dateFilter === 'past') {
      query.endTime = { $lt: now };
    }

    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      query.$or = [
        { title: regex },
        { shortDescription: regex },
        { description: regex },
        { category: regex },
        { venue: regex },
      ];
    }

    let sortObj = { startTime: 1 };
    if (sort === 'recent') {
      sortObj = { createdAt: -1 };
    } else if (sort === 'name') {
      sortObj = { title: 1 };
    }

    const events = await Event.find(query).sort(sortObj).lean();
    let formatted = events.map((event) => formatEventWithSeats(event));

    if (availability === 'available') {
      formatted = formatted.filter((e) => !e.seatInfo.isFull && !e.seatInfo.isClosed);
    } else if (availability === 'filling') {
      formatted = formatted.filter(
        (e) =>
          !e.seatInfo.isFull &&
          !e.seatInfo.isClosed &&
          (e.seatInfo.statusLabel === 'Filling Fast' || e.seatInfo.statusLabel === 'Almost Full')
      );
    } else if (availability === 'soldout') {
      formatted = formatted.filter((e) => e.seatInfo.isFull);
    }

    if (sort === 'seats') {
      formatted.sort((a, b) => b.remainingSeats - a.remainingSeats);
    }

    if (limit && Number(limit) > 0) {
      formatted = formatted.slice(0, Number(limit));
    }

    return res.status(200).json({
      success: true,
      count: formatted.length,
      events: formatted,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getEventById(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID format.',
      });
    }

    const event = await Event.findById(id).lean();
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      });
    }

    if (event.status === 'draft' && req.user?.role !== 'admin') {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      });
    }

    const activeCount = await Registration.countDocuments({
      eventId: event._id,
      registrationStatus: 'registered',
    });

    const formattedEvent = formatEventWithSeats(event, activeCount);

    const relatedRaw = await Event.find({
      _id: { $ne: event._id },
      category: event.category,
      status: 'published',
      endTime: { $gte: new Date() },
    })
      .sort({ startTime: 1 })
      .limit(3)
      .lean();

    const relatedEvents = relatedRaw.map((item) => formatEventWithSeats(item));

    let userRegistration = null;
    let isSaved = false;

    if (req.user) {
      userRegistration = await Registration.findOne({
        userId: req.user._id,
        eventId: event._id,
      }).lean();

      isSaved = (req.user.savedEvents || []).some(
        (savedId) => String(savedId) === String(event._id)
      );
    }

    return res.status(200).json({
      success: true,
      event: formattedEvent,
      relatedEvents,
      userRegistration,
      isSaved,
    });
  } catch (error) {
    return next(error);
  }
}

export async function createEvent(req, res, next) {
  try {
    const errors = validateEventPayload(req.body);
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors[0],
        errors,
      });
    }

    const {
      title,
      shortDescription,
      description,
      category,
      image,
      startTime,
      endTime,
      venue,
      organizerName,
      organizerContact,
      eligibility,
      maxParticipants,
      registrationDeadline,
      featured = false,
      status = 'published',
    } = req.body;

    const safeStatus = EVENT_STATUSES.includes(status) ? status : 'published';

    const event = await Event.create({
      title: String(title).trim(),
      shortDescription: String(shortDescription).trim(),
      description: String(description).trim(),
      category,
      image: image && String(image).trim() ? String(image).trim() : '/images/event-fallback.svg',
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      venue: String(venue).trim(),
      organizerName: String(organizerName).trim(),
      organizerContact: String(organizerContact).trim(),
      organizerId: req.user._id,
      eligibility: eligibility && String(eligibility).trim() ? String(eligibility).trim() : 'Open to all students',
      maxParticipants: Number(maxParticipants),
      registeredCount: 0,
      registrationDeadline: new Date(registrationDeadline),
      featured: Boolean(featured),
      status: safeStatus,
    });

    return res.status(201).json({
      success: true,
      message: 'Event created successfully.',
      event: formatEventWithSeats(event, 0),
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateEvent(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID format.',
      });
    }

    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      });
    }

    const currentRegisteredCount = await Registration.countDocuments({
      eventId: event._id,
      registrationStatus: 'registered',
    });

    const errors = validateEventPayload(req.body, {
      isEdit: true,
      currentRegisteredCount,
    });
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors[0],
        errors,
      });
    }

    const {
      title,
      shortDescription,
      description,
      category,
      image,
      startTime,
      endTime,
      venue,
      organizerName,
      organizerContact,
      eligibility,
      maxParticipants,
      registrationDeadline,
      featured,
      status,
    } = req.body;

    event.title = String(title).trim();
    event.shortDescription = String(shortDescription).trim();
    event.description = String(description).trim();
    event.category = category;
    event.image =
      image && String(image).trim() ? String(image).trim() : '/images/event-fallback.svg';
    event.startTime = new Date(startTime);
    event.endTime = new Date(endTime);
    event.venue = String(venue).trim();
    event.organizerName = String(organizerName).trim();
    event.organizerContact = String(organizerContact).trim();
    event.eligibility =
      eligibility && String(eligibility).trim()
        ? String(eligibility).trim()
        : 'Open to all students';
    event.maxParticipants = Number(maxParticipants);
    event.registeredCount = currentRegisteredCount;
    event.registrationDeadline = new Date(registrationDeadline);
    event.featured = Boolean(featured);
    if (status && EVENT_STATUSES.includes(status)) {
      event.status = status;
    }

    await event.save();

    return res.status(200).json({
      success: true,
      message: 'Event updated successfully.',
      event: formatEventWithSeats(event, currentRegisteredCount),
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateEventStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID format.',
      });
    }

    if (!EVENT_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value.',
      });
    }

    const event = await Event.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: `Event status updated to ${status}.`,
      event: formatEventWithSeats(event),
    });
  } catch (error) {
    return next(error);
  }
}

export async function deleteEvent(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID format.',
      });
    }

    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      });
    }

    const historyCount = await Registration.countDocuments({ eventId: event._id });
    if (historyCount > 0) {
      event.status = 'cancelled';
      await event.save();

      return res.status(200).json({
        success: true,
        action: 'cancelled',
        message:
          'This event has registration/participation history, so it was cancelled instead of deleted to preserve student records.',
        event: formatEventWithSeats(event),
      });
    }

    await User.updateMany(
      { savedEvents: event._id },
      { $pull: { savedEvents: event._id } }
    );
    await Event.findByIdAndDelete(event._id);

    return res.status(200).json({
      success: true,
      action: 'deleted',
      message: 'Event deleted permanently.',
    });
  } catch (error) {
    return next(error);
  }
}

