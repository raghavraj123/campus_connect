import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import User from '../models/User.js';

export async function getPublicStats(_req, res, next) {
  try {
    const now = new Date();
    const [totalEvents, upcomingEvents, totalStudents, confirmedParticipations] =
      await Promise.all([
        Event.countDocuments({ status: { $in: ['published', 'completed'] } }),
        Event.countDocuments({ status: 'published', endTime: { $gte: now } }),
        User.countDocuments({ role: 'student' }),
        Registration.countDocuments({
          registrationStatus: 'registered',
          attendanceStatus: 'present',
        }),
      ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalEvents,
        upcomingEvents,
        totalStudents,
        confirmedParticipations,
      },
    });
  } catch (error) {
    return next(error);
  }
}

