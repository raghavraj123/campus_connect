import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import User from '../models/User.js';
import { getPointsForCategory } from '../utils/passportUtils.js';

dotenv.config();

function relativeDate(daysOffset, hour = 10, minute = 0) {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  date.setHours(hour, minute, 0, 0);
  return date;
}

async function seedDatabase() {
  try {
    await connectDB();

    console.log('Clearing existing CampusConnect collections...');
    await Promise.all([
      Registration.deleteMany({}),
      Event.deleteMany({}),
      User.deleteMany({}),
    ]);

    const salt = await bcrypt.genSalt(10);
    const adminPasswordHash = await bcrypt.hash('Admin@123', salt);
    const studentPasswordHash = await bcrypt.hash('Student@123', salt);

    console.log('Creating demo users...');
    const [adminUser, primaryStudent, priya, rohan, ananya, kabir] = await User.create([
      {
        name: 'Raghav',
        email: 'admin@campusconnect.edu',
        passwordHash: adminPasswordHash,
        rollNumber: 'ADMIN-01',
        course: 'Faculty Coordinator',
        branch: 'Student Activities Council',
        year: 1,
        role: 'admin',
        interests: ['Technology', 'Entrepreneurship'],
        points: 0,
      },
      {
        name: 'Raghav',
        email: 'raghav@campusconnect.edu',
        passwordHash: studentPasswordHash,
        rollNumber: '202510116100176',
        course: 'MCA',
        branch: 'Computer Applications',
        year: 2,
        role: 'student',
        interests: ['Technology', 'Coding', 'Entrepreneurship', 'Career development'],
        points: 0,
      },
      {
        name: 'Priya Patel',
        email: 'priya.patel@campusconnect.edu',
        passwordHash: studentPasswordHash,
        rollNumber: 'IT2024029',
        course: 'B.Tech',
        branch: 'Information Technology',
        year: 2,
        role: 'student',
        interests: ['Music', 'Creative arts', 'Photography'],
        points: 0,
      },
      {
        name: 'Rohan Verma',
        email: 'rohan.verma@campusconnect.edu',
        passwordHash: studentPasswordHash,
        rollNumber: 'ME2023045',
        course: 'B.Tech',
        branch: 'Mechanical Engineering',
        year: 4,
        role: 'student',
        interests: ['Sports', 'Technology', 'Entrepreneurship'],
        points: 0,
      },
      {
        name: 'Ananya Nair',
        email: 'ananya.nair@campusconnect.edu',
        passwordHash: studentPasswordHash,
        rollNumber: 'EC2025011',
        course: 'B.Tech',
        branch: 'Electronics & Communication',
        year: 2,
        role: 'student',
        interests: ['Coding', 'Dance', 'Creative arts'],
        points: 0,
      },
      {
        name: 'Kabir Mehta',
        email: 'kabir.mehta@campusconnect.edu',
        passwordHash: studentPasswordHash,
        rollNumber: 'MBA2025008',
        course: 'MBA',
        branch: 'Innovation & Management',
        year: 1,
        role: 'student',
        interests: ['Entrepreneurship', 'Career development'],
        points: 0,
      },
    ]);

    console.log('Creating 19 realistic college events (15 upcoming + 4 completed)...');
    const eventsData = [
      {
        title: 'CodeFest — Coding Competition',
        shortDescription: 'Solve real-world algorithmic challenges in a high-energy 3-hour campus coding showdown.',
        description:
          'CodeFest brings together the sharpest problem solvers on campus for a competitive programming challenge. Participants will tackle five graded algorithmic problems spanning data structures, graphs, and dynamic programming. Top performers earn CampusConnect recognition and coding club mentorship.',
        category: 'Technical',
        image: '/images/event-codefest.svg',
        startTime: relativeDate(3, 10, 0),
        endTime: relativeDate(3, 13, 0),
        venue: 'Central Computing Lab, Block A',
        organizerName: 'ACM Student Chapter',
        organizerContact: 'acm@campusconnect.edu',
        organizerId: adminUser._id,
        eligibility: 'Open to all B.Tech, BCA, and MCA students',
        maxParticipants: 60,
        registrationDeadline: relativeDate(2, 23, 59),
        featured: true,
        status: 'published',
      },
      {
        title: 'InnovateX — Hackathon',
        shortDescription: 'Build functional software prototypes for campus sustainability in a 24-hour sprint.',
        description:
          'InnovateX is our flagship 24-hour campus hackathon focused on smart campus solutions, student productivity, and green tech. Form teams or register solo to match on-site, build with mentors from alumni startups, and pitch to a panel of industry engineers.',
        category: 'Hackathon',
        image: '/images/event-hackathon.svg',
        startTime: relativeDate(6, 9, 0),
        endTime: relativeDate(7, 15, 0),
        venue: 'Innovation Hub & Main Auditorium',
        organizerName: 'Tinkerers & Developers Guild',
        organizerContact: 'innovatex@campusconnect.edu',
        organizerId: adminUser._id,
        eligibility: 'All undergraduate & postgraduate students',
        maxParticipants: 80,
        registrationDeadline: relativeDate(5, 20, 0),
        featured: true,
        status: 'published',
      },
      {
        title: 'WebCraft — React Workshop',
        shortDescription: 'Hands-on workshop covering React components, hooks, routing, and API integration.',
        description:
          'Learn how modern single-page web applications are built from scratch. In this guided 3-hour session, you will build reusable React components, manage state with hooks, integrate REST APIs with Fetch, and structure clean CSS layouts.',
        category: 'Workshop',
        image: '/images/event-workshop.svg',
        startTime: relativeDate(4, 14, 0),
        endTime: relativeDate(4, 17, 0),
        venue: 'Seminar Hall 2, CS Building',
        organizerName: 'WebDev Society',
        organizerContact: 'webdev@campusconnect.edu',
        organizerId: adminUser._id,
        eligibility: 'Basic HTML, CSS & JavaScript knowledge recommended',
        maxParticipants: 40,
        registrationDeadline: relativeDate(4, 10, 0),
        featured: true,
        status: 'published',
      },
      {
        title: 'Cultural Carnival',
        shortDescription: 'Celebrate campus diversity with live folk performances, food stalls, and street art.',
        description:
          'Cultural Carnival transforms the main quadrangle into a vibrant festival of music, regional cuisine, dance showcases, and student craft booths. Join hundreds of students for an unforgettable evening of community celebration.',
        category: 'Cultural',
        image: '/images/event-cultural.svg',
        startTime: relativeDate(8, 16, 0),
        endTime: relativeDate(8, 21, 0),
        venue: 'Main Quadrangle Lawn',
        organizerName: 'Cultural Affairs Committee',
        organizerContact: 'culture@campusconnect.edu',
        organizerId: adminUser._id,
        eligibility: 'Open to all students and faculty',
        maxParticipants: 200,
        registrationDeadline: relativeDate(8, 12, 0),
        featured: true,
        status: 'published',
      },
      {
        title: 'Battle of Bands',
        shortDescription: 'Campus rock, indie, and fusion bands compete live under the amphitheater lights.',
        description:
          'Six shortlisted student bands take the amphitheater stage for 20-minute original and cover sets. Judged on tight instrumentation, vocal delivery, and crowd energy. Bring your friends and cheer for your favorite campus musicians!',
        category: 'Cultural',
        image: '/images/event-music.svg',
        startTime: relativeDate(4, 15, 30),
        endTime: relativeDate(4, 18, 30),
        venue: 'Open Air Amphitheater',
        organizerName: 'Rhapsody Music Club',
        organizerContact: 'rhapsody@campusconnect.edu',
        organizerId: adminUser._id,
        eligibility: 'Open to all students',
        maxParticipants: 120,
        registrationDeadline: relativeDate(4, 13, 0),
        featured: false,
        status: 'published',
      },
      {
        title: 'Campus Cricket League',
        shortDescription: 'Inter-departmental 8-over knockout cricket tournament on the central turf.',
        description:
          'Cheer for or compete with department squads in the annual Campus Cricket League. Fast-paced 8-over matches, live scoreboards, and fair-play awards across four days of sporting action.',
        category: 'Sports',
        image: '/images/event-sports.svg',
        startTime: relativeDate(10, 7, 30),
        endTime: relativeDate(10, 13, 0),
        venue: 'University Cricket Ground',
        organizerName: 'Sports & Athletics Board',
        organizerContact: 'sports@campusconnect.edu',
        organizerId: adminUser._id,
        eligibility: 'Registered department players & student spectators',
        maxParticipants: 100,
        registrationDeadline: relativeDate(9, 18, 0),
        featured: false,
        status: 'published',
      },
      {
        title: 'Capture the Campus — Photography Contest',
        shortDescription: 'Walk the campus during golden hour and submit your best storytelling frame.',
        description:
          'Participants receive three surprise visual themes at the briefing desk and get 3 hours to shoot across campus using DSLRs or smartphones. Winning prints will be exhibited in the central library atrium.',
        category: 'Creative Arts',
        image: '/images/event-photography.svg',
        startTime: relativeDate(5, 16, 0),
        endTime: relativeDate(5, 19, 0),
        venue: 'Fine Arts Studio & Campus Grounds',
        organizerName: 'ShutterBug Photography Club',
        organizerContact: 'shutterbug@campusconnect.edu',
        organizerId: adminUser._id,
        eligibility: 'Open to all students with phone or DSLR camera',
        maxParticipants: 35,
        registrationDeadline: relativeDate(5, 12, 0),
        featured: false,
        status: 'published',
      },
      {
        title: 'Startup Summit',
        shortDescription: 'Alumni founders share candid lessons on building products from dorm rooms.',
        description:
          'Hear directly from three college alumni who scaled student side-projects into funded startups. Includes a fireside chat on product validation, bootstrapping, and an open Q&A session with student entrepreneurs.',
        category: 'Seminar',
        image: '/images/event-startup.svg',
        startTime: relativeDate(9, 11, 0),
        endTime: relativeDate(9, 13, 30),
        venue: 'Dr. APJ Kalam Auditorium',
        organizerName: 'E-Cell CampusConnect',
        organizerContact: 'ecell@campusconnect.edu',
        organizerId: adminUser._id,
        eligibility: 'Open to all years and branches',
        maxParticipants: 150,
        registrationDeadline: relativeDate(9, 9, 0),
        featured: true,
        status: 'published',
      },
      {
        title: 'Design Sprint — UI/UX Workshop',
        shortDescription: 'Master wireframing, visual hierarchy, and rapid usability testing in one afternoon.',
        description:
          'A practical design sprint where students work in pairs to redesign a broken campus workflow from user research to clickable prototype. Ideal for aspiring product designers and frontend developers.',
        category: 'Workshop',
        image: '/images/event-design.svg',
        startTime: relativeDate(11, 14, 0),
        endTime: relativeDate(11, 17, 0),
        venue: 'Design Lab 104, Architecture Wing',
        organizerName: 'PixelCraft Design Collective',
        organizerContact: 'pixelcraft@campusconnect.edu',
        organizerId: adminUser._id,
        eligibility: 'Open to all students; bring a laptop',
        maxParticipants: 30,
        registrationDeadline: relativeDate(11, 10, 0),
        featured: false,
        status: 'published',
      },
      {
        title: 'Career Connect — Placement Seminar',
        shortDescription: 'Resume reviews, technical interview prep, and recruiter expectations decoded.',
        description:
          'Prepare confidently for upcoming campus internships and final placements. Training & Placement officers and senior placed students walk through ATS-friendly resumes, project storytelling, and viva tips.',
        category: 'Career',
        image: '/images/event-career.svg',
        startTime: relativeDate(12, 10, 30),
        endTime: relativeDate(12, 12, 30),
        venue: 'Placement Cell Conference Hall',
        organizerName: 'Training & Placement Cell',
        organizerContact: 'placements@campusconnect.edu',
        organizerId: adminUser._id,
        eligibility: 'Final and pre-final year students prioritized, open to all',
        maxParticipants: 90,
        registrationDeadline: relativeDate(12, 8, 0),
        featured: false,
        status: 'published',
      },
      {
        title: 'Robotics Workshop',
        shortDescription: 'Assemble and program an obstacle-avoiding microcontroller rover from scratch.',
        description:
          'Get hands-on with ultrasonic sensors, motor drivers, and embedded C logic. Hardware kits are provided in teams of two at the robotics workbench. No prior hardware experience required.',
        category: 'Workshop',
        image: '/images/event-robotics.svg',
        startTime: relativeDate(13, 10, 0),
        endTime: relativeDate(13, 14, 0),
        venue: 'Mechatronics Lab, Block C',
        organizerName: 'RoboTech Club',
        organizerContact: 'robotech@campusconnect.edu',
        organizerId: adminUser._id,
        eligibility: 'Open to all engineering & science students',
        maxParticipants: 25,
        registrationDeadline: relativeDate(12, 20, 0),
        featured: false,
        status: 'published',
      },
      {
        title: 'Debate Championship',
        shortDescription: 'Parliamentary style campus debate tackling technology ethics and education policy.',
        description:
          'Sharpen your critical thinking and public speaking in a structured British Parliamentary debate tournament. Motions are released 15 minutes before each round, testing clarity, persuasion, and teamwork.',
        category: 'Club Activity',
        image: '/images/event-debate.svg',
        startTime: relativeDate(14, 15, 0),
        endTime: relativeDate(14, 18, 0),
        venue: 'Humanities Seminar Room 3',
        organizerName: 'Literary & Debating Society',
        organizerContact: 'litdeb@campusconnect.edu',
        organizerId: adminUser._id,
        eligibility: 'Open to all students',
        maxParticipants: 40,
        registrationDeadline: relativeDate(14, 11, 0),
        featured: false,
        status: 'published',
      },
      {
        title: 'Open Mic Night',
        shortDescription: 'An intimate evening of acoustic music, stand-up comedy, and spoken word poetry.',
        description:
          'Step up to the mic or relax under string lights with peers! Performers get 5 minutes on stage to share original poetry, acoustic covers, or storytelling. Sign up to reserve a performer or audience seat.',
        category: 'Creative Arts',
        image: '/images/event-openmic.svg',
        startTime: relativeDate(15, 18, 0),
        endTime: relativeDate(15, 20, 30),
        venue: 'Student Union Courtyard',
        organizerName: 'Expressions Arts Club',
        organizerContact: 'expressions@campusconnect.edu',
        organizerId: adminUser._id,
        eligibility: 'Open to all students',
        maxParticipants: 75,
        registrationDeadline: relativeDate(15, 15, 0),
        featured: false,
        status: 'published',
      },
      {
        title: 'Cybersecurity Awareness Seminar',
        shortDescription: 'Practical defense against phishing, API vulnerabilities, and weak auth flows.',
        description:
          'Learn how web applications get compromised and how developers protect user credentials, cookies, and APIs. Features live safe demonstrations of password hashing, JWT security, and OWASP top risks.',
        category: 'Seminar',
        image: '/images/event-cyber.svg',
        startTime: relativeDate(16, 11, 0),
        endTime: relativeDate(16, 13, 0),
        venue: 'Lecture Theater 1',
        organizerName: 'InfoSec Student Group',
        organizerContact: 'infosec@campusconnect.edu',
        organizerId: adminUser._id,
        eligibility: 'Open to all students',
        maxParticipants: 100,
        registrationDeadline: relativeDate(16, 9, 0),
        featured: false,
        status: 'published',
      },
      {
        title: 'Entrepreneurship Bootcamp',
        shortDescription: 'Intensive ideathon covering lean canvas, market sizing, and pitch decks.',
        description:
          'Spend a focused Saturday turning raw ideas into structured business models. Mentors help student teams define customer segments, revenue models, and crisp 3-minute investor pitches.',
        category: 'Career',
        image: '/images/event-bootcamp.svg',
        startTime: relativeDate(18, 9, 30),
        endTime: relativeDate(18, 16, 0),
        venue: 'Management Seminar Complex',
        organizerName: 'VentureLab Campus',
        organizerContact: 'venturelab@campusconnect.edu',
        organizerId: adminUser._id,
        eligibility: 'Open to all undergraduate & MBA students',
        maxParticipants: 5,
        registrationDeadline: relativeDate(17, 22, 0),
        featured: false,
        status: 'published',
      },
      // Completed past events for demonstrating Event Passport points, levels, and badges
      {
        title: 'Algorithm Arena — DSA Bootcamp',
        shortDescription: 'Completed intensive workshop on trees, graphs, and interview problem patterns.',
        description:
          'A full-afternoon technical session exploring recursion, graph traversal, and time-complexity trade-offs for technical interviews.',
        category: 'Technical',
        image: '/images/event-codefest.svg',
        startTime: relativeDate(-20, 10, 0),
        endTime: relativeDate(-20, 13, 0),
        venue: 'CS Seminar Hall 1',
        organizerName: 'ACM Student Chapter',
        organizerContact: 'acm@campusconnect.edu',
        organizerId: adminUser._id,
        eligibility: 'All students',
        maxParticipants: 50,
        registrationDeadline: relativeDate(-21, 20, 0),
        featured: false,
        status: 'completed',
      },
      {
        title: 'TechSpark Annual Symposium',
        shortDescription: 'Completed student tech talks on cloud architecture and clean JavaScript.',
        description:
          'Lightning talks and live coding demos presented by senior engineering students and campus tech leads.',
        category: 'Technical',
        image: '/images/event-cyber.svg',
        startTime: relativeDate(-14, 14, 0),
        endTime: relativeDate(-14, 17, 0),
        venue: 'Main Auditorium',
        organizerName: 'IEEE Student Branch',
        organizerContact: 'ieee@campusconnect.edu',
        organizerId: adminUser._id,
        eligibility: 'All students',
        maxParticipants: 80,
        registrationDeadline: relativeDate(-15, 18, 0),
        featured: false,
        status: 'completed',
      },
      {
        title: 'HackSprint Mini-Hackathon',
        shortDescription: 'Completed 12-hour rapid prototyping challenge for campus utilities.',
        description:
          'Student teams built lightweight campus utilities and presented working demos in a 12-hour sprint.',
        category: 'Hackathon',
        image: '/images/event-hackathon.svg',
        startTime: relativeDate(-9, 9, 0),
        endTime: relativeDate(-9, 21, 0),
        venue: 'Innovation Hub',
        organizerName: 'Tinkerers & Developers Guild',
        organizerContact: 'innovatex@campusconnect.edu',
        organizerId: adminUser._id,
        eligibility: 'All students',
        maxParticipants: 60,
        registrationDeadline: relativeDate(-10, 20, 0),
        featured: false,
        status: 'completed',
      },
      {
        title: 'Git & Open Source Workshop',
        shortDescription: 'Completed hands-on Git branching, pull requests, and collaboration lab.',
        description:
          'Students practiced collaborative Git workflows, resolving merge conflicts, and contributing to campus open-source repositories.',
        category: 'Workshop',
        image: '/images/event-workshop.svg',
        startTime: relativeDate(-5, 15, 0),
        endTime: relativeDate(-5, 17, 30),
        venue: 'Lab 202, Block A',
        organizerName: 'WebDev Society',
        organizerContact: 'webdev@campusconnect.edu',
        organizerId: adminUser._id,
        eligibility: 'All students',
        maxParticipants: 45,
        registrationDeadline: relativeDate(-6, 18, 0),
        featured: false,
        status: 'completed',
      },
    ];

    const createdEvents = await Event.create(eventsData);
    const byTitle = Object.fromEntries(createdEvents.map((e) => [e.title, e]));

    console.log('Creating registrations and attendance records...');
    const regSeeds = [
      // Primary student Raghav: 4 completed & attended events (30 + 30 + 50 + 20 = 130 pts -> Active Participant + First Step + Hackathon Hero!)
      {
        userId: primaryStudent._id,
        eventId: byTitle['Algorithm Arena — DSA Bootcamp']._id,
        registrationDate: relativeDate(-22, 11, 0),
        registrationStatus: 'registered',
        attendanceStatus: 'present',
        pointsAwarded: getPointsForCategory('Technical'),
      },
      {
        userId: primaryStudent._id,
        eventId: byTitle['TechSpark Annual Symposium']._id,
        registrationDate: relativeDate(-16, 15, 0),
        registrationStatus: 'registered',
        attendanceStatus: 'present',
        pointsAwarded: getPointsForCategory('Technical'),
      },
      {
        userId: primaryStudent._id,
        eventId: byTitle['HackSprint Mini-Hackathon']._id,
        registrationDate: relativeDate(-11, 10, 0),
        registrationStatus: 'registered',
        attendanceStatus: 'present',
        pointsAwarded: getPointsForCategory('Hackathon'),
      },
      {
        userId: primaryStudent._id,
        eventId: byTitle['Git & Open Source Workshop']._id,
        registrationDate: relativeDate(-7, 12, 0),
        registrationStatus: 'registered',
        attendanceStatus: 'present',
        pointsAwarded: getPointsForCategory('Workshop'),
      },
      // Raghav's upcoming registrations (note: WebCraft overlaps with Battle of Bands so Clash Detector can be tested!)
      {
        userId: primaryStudent._id,
        eventId: byTitle['WebCraft — React Workshop']._id,
        registrationDate: relativeDate(-1, 10, 0),
        registrationStatus: 'registered',
        attendanceStatus: 'pending',
        pointsAwarded: 0,
      },
      {
        userId: primaryStudent._id,
        eventId: byTitle['Startup Summit']._id,
        registrationDate: relativeDate(-1, 14, 0),
        registrationStatus: 'registered',
        attendanceStatus: 'pending',
        pointsAwarded: 0,
      },
      // Raghav's cancelled registration
      {
        userId: primaryStudent._id,
        eventId: byTitle['Campus Cricket League']._id,
        registrationDate: relativeDate(-2, 9, 0),
        registrationStatus: 'cancelled',
        attendanceStatus: 'pending',
        pointsAwarded: 0,
      },

      // Other students' registrations to populate seat occupancy & admin participant tables
      {
        userId: priya._id,
        eventId: byTitle['Cultural Carnival']._id,
        registrationDate: relativeDate(-1, 16, 0),
        registrationStatus: 'registered',
        attendanceStatus: 'pending',
        pointsAwarded: 0,
      },
      {
        userId: priya._id,
        eventId: byTitle['Capture the Campus — Photography Contest']._id,
        registrationDate: relativeDate(-1, 17, 0),
        registrationStatus: 'registered',
        attendanceStatus: 'pending',
        pointsAwarded: 0,
      },
      {
        userId: priya._id,
        eventId: byTitle['Entrepreneurship Bootcamp']._id,
        registrationDate: relativeDate(-1, 12, 0),
        registrationStatus: 'registered',
        attendanceStatus: 'pending',
        pointsAwarded: 0,
      },
      {
        userId: rohan._id,
        eventId: byTitle['Entrepreneurship Bootcamp']._id,
        registrationDate: relativeDate(-1, 12, 30),
        registrationStatus: 'registered',
        attendanceStatus: 'pending',
        pointsAwarded: 0,
      },
      {
        userId: ananya._id,
        eventId: byTitle['Entrepreneurship Bootcamp']._id,
        registrationDate: relativeDate(-1, 13, 0),
        registrationStatus: 'registered',
        attendanceStatus: 'pending',
        pointsAwarded: 0,
      },
      {
        userId: kabir._id,
        eventId: byTitle['Entrepreneurship Bootcamp']._id,
        registrationDate: relativeDate(-1, 13, 30),
        registrationStatus: 'registered',
        attendanceStatus: 'pending',
        pointsAwarded: 0,
      },
      {
        userId: rohan._id,
        eventId: byTitle['CodeFest — Coding Competition']._id,
        registrationDate: relativeDate(-1, 9, 0),
        registrationStatus: 'registered',
        attendanceStatus: 'pending',
        pointsAwarded: 0,
      },
      {
        userId: ananya._id,
        eventId: byTitle['CodeFest — Coding Competition']._id,
        registrationDate: relativeDate(-1, 9, 30),
        registrationStatus: 'registered',
        attendanceStatus: 'pending',
        pointsAwarded: 0,
      },
      {
        userId: kabir._id,
        eventId: byTitle['Startup Summit']._id,
        registrationDate: relativeDate(-1, 11, 0),
        registrationStatus: 'registered',
        attendanceStatus: 'pending',
        pointsAwarded: 0,
      },
      {
        userId: priya._id,
        eventId: byTitle['Git & Open Source Workshop']._id,
        registrationDate: relativeDate(-7, 14, 0),
        registrationStatus: 'registered',
        attendanceStatus: 'present',
        pointsAwarded: getPointsForCategory('Workshop'),
      },
      {
        userId: ananya._id,
        eventId: byTitle['HackSprint Mini-Hackathon']._id,
        registrationDate: relativeDate(-11, 12, 0),
        registrationStatus: 'registered',
        attendanceStatus: 'present',
        pointsAwarded: getPointsForCategory('Hackathon'),
      },
    ];

    await Registration.create(regSeeds);

    // Sync event registeredCount accurately from active registrations
    const counts = await Registration.aggregate([
      { $match: { registrationStatus: 'registered' } },
      { $group: { _id: '$eventId', count: { $sum: 1 } } },
    ]);
    await Promise.all(
      counts.map((item) =>
        Event.findByIdAndUpdate(item._id, { registeredCount: item.count })
      )
    );

    // Sync user points and add saved bookmarks for primary student
    const userPoints = await Registration.aggregate([
      { $match: { registrationStatus: 'registered', attendanceStatus: 'present' } },
      { $group: { _id: '$userId', totalPoints: { $sum: '$pointsAwarded' } } },
    ]);
    await Promise.all(
      userPoints.map((item) =>
        User.findByIdAndUpdate(item._id, { points: item.totalPoints })
      )
    );

    await User.findByIdAndUpdate(primaryStudent._id, {
      savedEvents: [
        byTitle['InnovateX — Hackathon']._id,
        byTitle['CodeFest — Coding Competition']._id,
        byTitle['Cybersecurity Awareness Seminar']._id,
      ],
    });

    console.log('Database seeded successfully!');
    console.log('--- Demo Credentials (Local ESE Testing Only) ---');
    console.log('Admin:   admin@campusconnect.edu / Admin@123');
    console.log('Student: raghav@campusconnect.edu / Student@123');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    await mongoose.connection.close();
    process.exit(1);
  }
}

seedDatabase();

