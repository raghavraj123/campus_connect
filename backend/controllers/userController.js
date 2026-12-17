import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import User, { ALLOWED_INTERESTS } from '../models/User.js';
import {
  calculateBadges,
  calculateLevelInfo,
  getCategoriesForInterests,
} from '../utils/passportUtils.js';
import { formatEventWithSeats } from '../utils/seatTracker.js';
import { isValidObjectId } from '../utils/validators.js';

export async function getUserProfile(req, res, next) {
  try {
    const user = await User.findById(req.user._id).select('-passwordHash');
    return res.status(200).json({
      success: true,
      user: user.toSafeObject(),
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateUserProfile(req, res, next) {
  try {
    const { name, rollNumber, course, branch, year, interests } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    if (name !== undefined) {
      if (String(name).trim().length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Name must be at least 2 characters.',
        });
      }
      user.name = String(name).trim();
    }

    if (rollNumber !== undefined) {
      user.rollNumber = String(rollNumber).trim();
    }
    if (course !== undefined) {
      user.course = String(course).trim();
    }
    if (branch !== undefined) {
      user.branch = String(branch).trim();
    }
    if (year !== undefined) {
      const parsedYear = Number(year);
      if (!Number.isInteger(parsedYear) || parsedYear < 1 || parsedYear > 6) {
        return res.status(400).json({
          success: false,
          message: 'Year of study must be between 1 and 6.',
        });
      }
      user.year = parsedYear;
    }
    if (interests !== undefined) {
      if (!Array.isArray(interests)) {
        return res.status(400).json({
          success: false,
          message: 'Interests must be a list of strings.',
        });
      }
      user.interests = interests.filter((item) => ALLOWED_INTERESTS.includes(item));
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: user.toSafeObject(),
    });
  } catch (error) {
    return next(error);
  }
}

export async function getEventPassport(req, res, next) {
  try {
    const attendedRegistrations = await Registration.find({
      userId: req.user._id,
      registrationStatus: 'registered',
      attendanceStatus: 'present',
    })
      .populate('eventId')
      .sort({ updatedAt: -1 })
      .lean();

    const validAttended = attendedRegistrations.filter((reg) => Boolean(reg.eventId));

    const totalPoints = validAttended.reduce(
      (sum, reg) => sum + (Number(reg.pointsAwarded) || 0),
      0
    );

    if (req.user.points !== totalPoints) {
      await User.findByIdAndUpdate(req.user._id, { points: totalPoints });
    }

    const levelInfo = calculateLevelInfo(totalPoints);
    const badges = calculateBadges(validAttended);

    const categoryBreakdownMap = {};
    const participationHistory = validAttended.map((reg) => {
      const ev = reg.eventId;
      categoryBreakdownMap[ev.category] = (categoryBreakdownMap[ev.category] || 0) + 1;
      return {
        registrationId: reg._id,
        eventId: ev._id,
        title: ev.title,
        category: ev.category,
        venue: ev.venue,
        startTime: ev.startTime,
        endTime: ev.endTime,
        pointsAwarded: reg.pointsAwarded,
        attendedAt: reg.updatedAt,
      };
    });

    const categoriesAttended = Object.entries(categoryBreakdownMap).map(([category, count]) => ({
      category,
      count,
    }));

    return res.status(200).json({
      success: true,
      passport: {
        student: {
          _id: req.user._id,
          name: req.user.name,
          email: req.user.email,
          rollNumber: req.user.rollNumber,
          course: req.user.course,
          branch: req.user.branch,
          year: req.user.year,
        },
        totalPoints,
        completedEventsCount: participationHistory.length,
        levelInfo,
        badges,
        categoriesAttended,
        participationHistory,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function getRecommendations(req, res, next) {
  try {
    const now = new Date();
    const userInterests = req.user.interests || [];
    const matchedCategories = getCategoriesForInterests(userInterests);

    const activeRegs = await Registration.find({
      userId: req.user._id,
      registrationStatus: 'registered',
    }).lean();
    const registeredEventIds = activeRegs.map((reg) => reg.eventId);

    const baseQuery = {
      status: 'published',
      endTime: { $gte: now },
      registrationDeadline: { $gte: now },
      _id: { $nin: registeredEventIds },
    };

    let events = [];
    let isPersonalized = false;

    if (matchedCategories.length > 0) {
      events = await Event.find({
        ...baseQuery,
        category: { $in: matchedCategories },
      })
        .sort({ startTime: 1 })
        .limit(6)
        .lean();

      if (events.length > 0) {
        isPersonalized = true;
      }
    }

    if (events.length < 4) {
      const existingIds = events.map((e) => e._id);
      const fallback = await Event.find({
        ...baseQuery,
        _id: { $nin: [...registeredEventIds, ...existingIds] },
      })
        .sort({ featured: -1, registeredCount: -1, startTime: 1 })
        .limit(6 - events.length)
        .lean();

      events = [...events, ...fallback];
    }

    const formatted = events
      .map((ev) => {
        const withSeats = formatEventWithSeats(ev);
        const matchesInterest = matchedCategories.includes(ev.category);
        return {
          ...withSeats,
          recommendationReason: matchesInterest
            ? `Matches your ${ev.category} interests`
            : 'Popular upcoming campus event',
        };
      })
      .filter((ev) => !ev.seatInfo.isFull && !ev.seatInfo.isClosed);

    return res.status(200).json({
      success: true,
      isPersonalized,
      matchedCategories,
      recommendations: formatted,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getSavedEvents(req, res, next) {
  try {
    const user = await User.findById(req.user._id).populate('savedEvents').lean();
    const saved = (user?.savedEvents || [])
      .filter((ev) => ev && ev.status !== 'draft')
      .map((ev) => formatEventWithSeats(ev));

    return res.status(200).json({
      success: true,
      count: saved.length,
      events: saved,
    });
  } catch (error) {
    return next(error);
  }
}

export async function saveEvent(req, res, next) {
  try {
    const { eventId } = req.params;
    if (!isValidObjectId(eventId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID.',
      });
    }

    const event = await Event.findById(eventId).lean();
    if (!event || event.status === 'draft') {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $addToSet: { savedEvents: eventId } },
      { new: true }
    ).select('-passwordHash');

    return res.status(200).json({
      success: true,
      message: 'Event bookmarked.',
      savedEvents: updatedUser.savedEvents,
    });
  } catch (error) {
    return next(error);
  }
}

export async function removeSavedEvent(req, res, next) {
  try {
    const { eventId } = req.params;
    if (!isValidObjectId(eventId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID.',
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $pull: { savedEvents: eventId } },
      { new: true }
    ).select('-passwordHash');

    return res.status(200).json({
      success: true,
      message: 'Bookmark removed.',
      savedEvents: updatedUser.savedEvents,
    });
  } catch (error) {
    return next(error);
  }
}

