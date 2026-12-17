import Event, { EVENT_CATEGORIES } from '../models/Event.js';
import Registration from '../models/Registration.js';
import User from '../models/User.js';
import { getPointsForCategory } from '../utils/passportUtils.js';
import { formatEventWithSeats } from '../utils/seatTracker.js';
import { isValidObjectId } from '../utils/validators.js';

export async function getAdminStats(_req, res, next) {
  try {
    const now = new Date();

    const [
      allEvents,
      totalRegistrations,
      totalStudents,
      confirmedAttendance,
      recentRegistrationsRaw,
    ] = await Promise.all([
      Event.find({}).sort({ createdAt: -1 }).lean(),
      Registration.countDocuments({ registrationStatus: 'registered' }),
      User.countDocuments({ role: 'student' }),
      Registration.countDocuments({
        registrationStatus: 'registered',
        attendanceStatus: 'present',
      }),
      Registration.find({ registrationStatus: 'registered' })
        .sort({ registrationDate: -1 })
        .limit(8)
        .populate('userId', 'name email rollNumber course')
        .populate('eventId', 'title category startTime venue')
        .lean(),
    ]);

    const totalEvents = allEvents.length;
    const upcomingEventsList = allEvents
      .filter((e) => e.status === 'published' && new Date(e.endTime) >= now)
      .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
    const completedEventsCount = allEvents.filter(
      (e) => e.status === 'completed' || (e.status === 'published' && new Date(e.endTime) < now)
    ).length;

    const categoryMap = {};
    for (const cat of EVENT_CATEGORIES) {
      categoryMap[cat] = 0;
    }
    for (const ev of allEvents) {
      categoryMap[ev.category] = (categoryMap[ev.category] || 0) + 1;
    }

    const categoryStats = Object.entries(categoryMap)
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count);

    return res.status(200).json({
      success: true,
      stats: {
        totalEvents,
        upcomingEvents: upcomingEventsList.length,
        completedEvents: completedEventsCount,
        totalRegistrations,
        totalStudents,
        confirmedAttendance,
      },
      categoryStats,
      recentEvents: allEvents.slice(0, 6).map((e) => formatEventWithSeats(e)),
      upcomingEvents: upcomingEventsList.slice(0, 5).map((e) => formatEventWithSeats(e)),
      recentRegistrations: recentRegistrationsRaw,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getAdminEvents(req, res, next) {
  try {
    const { search = '', status = '', category = '' } = req.query;
    const query = {};

    if (status && status !== 'All') {
      query.status = status;
    }
    if (category && category !== 'All') {
      query.category = category;
    }
    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      query.$or = [{ title: regex }, { venue: regex }, { organizerName: regex }];
    }

    const events = await Event.find(query).sort({ startTime: -1 }).lean();

    const regCounts = await Registration.aggregate([
      {
        $group: {
          _id: '$eventId',
          activeCount: {
            $sum: { $cond: [{ $eq: ['$registrationStatus', 'registered'] }, 1, 0] },
          },
          presentCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$registrationStatus', 'registered'] },
                    { $eq: ['$attendanceStatus', 'present'] },
                  ],
                },
                1,
                0,
              ],
            },
          },
          historyCount: { $sum: 1 },
        },
      },
    ]);

    const countsMap = new Map(regCounts.map((item) => [String(item._id), item]));

    const formatted = events.map((event) => {
      const counts = countsMap.get(String(event._id)) || {
        activeCount: event.registeredCount || 0,
        presentCount: 0,
        historyCount: 0,
      };
      return {
        ...formatEventWithSeats(event, counts.activeCount),
        presentCount: counts.presentCount,
        historyCount: counts.historyCount,
      };
    });

    return res.status(200).json({
      success: true,
      count: formatted.length,
      events: formatted,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getEventParticipants(req, res, next) {
  try {
    const { id } = req.params;
    const { search = '', attendanceStatus = '' } = req.query;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID.',
      });
    }

    const event = await Event.findById(id).lean();
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      });
    }

    const query = { eventId: event._id };
    if (attendanceStatus && attendanceStatus !== 'All') {
      query.attendanceStatus = attendanceStatus;
    }

    let participants = await Registration.find(query)
      .populate('userId', 'name email rollNumber course branch year points')
      .sort({ registrationDate: -1 })
      .lean();

    if (search && search.trim()) {
      const term = search.trim().toLowerCase();
      participants = participants.filter((reg) => {
        const student = reg.userId;
        if (!student) return false;
        return (
          student.name?.toLowerCase().includes(term) ||
          student.email?.toLowerCase().includes(term) ||
          student.rollNumber?.toLowerCase().includes(term) ||
          student.course?.toLowerCase().includes(term)
        );
      });
    }

    const activeCount = await Registration.countDocuments({
      eventId: event._id,
      registrationStatus: 'registered',
    });

    return res.status(200).json({
      success: true,
      event: formatEventWithSeats(event, activeCount),
      count: participants.length,
      participants,
    });
  } catch (error) {
    return next(error);
  }
}

export async function markAttendance(req, res, next) {
  try {
    const { id } = req.params;
    const { attendanceStatus } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid registration ID.',
      });
    }

    if (!['pending', 'present', 'absent'].includes(attendanceStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Attendance status must be pending, present, or absent.',
      });
    }

    const registration = await Registration.findById(id).populate('eventId');
    if (!registration) {
      return res.status(404).json({
        success: false,
        message: 'Registration record not found.',
      });
    }

    if (registration.registrationStatus !== 'registered') {
      return res.status(400).json({
        success: false,
        message: 'Attendance cannot be marked for a cancelled registration.',
      });
    }

    if (!registration.eventId) {
      return res.status(404).json({
        success: false,
        message: 'Associated event no longer exists.',
      });
    }

    const pointsForEvent = getPointsForCategory(registration.eventId.category);
    registration.attendanceStatus = attendanceStatus;
    registration.pointsAwarded = attendanceStatus === 'present' ? pointsForEvent : 0;
    await registration.save();

    // Recompute student's total points from confirmed attendance records to avoid drift or double counting
    const allAttended = await Registration.find({
      userId: registration.userId,
      registrationStatus: 'registered',
      attendanceStatus: 'present',
    }).lean();

    const recalculatedPoints = allAttended.reduce(
      (sum, item) => sum + (Number(item.pointsAwarded) || 0),
      0
    );

    await User.findByIdAndUpdate(registration.userId, { points: recalculatedPoints });

    const updated = await Registration.findById(registration._id)
      .populate('userId', 'name email rollNumber course branch year points')
      .populate('eventId', 'title category')
      .lean();

    return res.status(200).json({
      success: true,
      message:
        attendanceStatus === 'present'
          ? `Attendance confirmed. ${pointsForEvent} passport points awarded.`
          : `Attendance updated to ${attendanceStatus}.`,
      registration: updated,
      studentPoints: recalculatedPoints,
    });
  } catch (error) {
    return next(error);
  }
}

