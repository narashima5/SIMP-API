"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dummyNotifications = exports.dummyFeedbacks = exports.dummyProgressReports = exports.dummyApplications = exports.dummyInternships = exports.dummyOrganizations = exports.dummyCoordinators = exports.dummyStudents = exports.dummyUsers = void 0;
exports.dummyUsers = [
    {
        _id: 'usr_mock_stud_001',
        email: 'aravind.s@student.edu',
        passwordHash: '$2a$10$XyZ123MockHashForTestingPurposesOnly1234',
        role: 'student',
        isActive: true,
        isVerified: true,
    },
    {
        _id: 'usr_mock_coord_001',
        email: 'priya.r@university.edu',
        passwordHash: '$2a$10$XyZ123MockHashForTestingPurposesOnly1234',
        role: 'coordinator',
        isActive: true,
        isVerified: true,
    },
    {
        _id: 'usr_mock_org_001',
        email: 'hiring@techcorp.com',
        passwordHash: '$2a$10$XyZ123MockHashForTestingPurposesOnly1234',
        role: 'organization',
        isActive: true,
        isVerified: true,
    },
    {
        _id: 'usr_mock_admin_001',
        email: 'admin@simp.org',
        passwordHash: '$2a$10$XyZ123MockHashForTestingPurposesOnly1234',
        role: 'admin',
        isActive: true,
        isVerified: true,
    },
];
exports.dummyStudents = [
    {
        _id: 'stud_mock_202',
        user: 'usr_mock_stud_001',
        name: 'Aravind Swamy',
        studentId: '2023CS8042',
        department: 'Computer Science & Engineering',
        phone: '+91 9876543210',
        cgpa: 8.9,
        skills: ['React', 'Node.js', 'TypeScript', 'MongoDB', 'REST APIs'],
        resumeUrl: 'https://example.com/resumes/aravind_swamy.pdf',
        bio: 'Aspiring Full Stack Engineer looking for web development internships.',
        assignedCoordinator: 'coord_mock_203',
        placementStatus: 'unplaced',
    },
];
exports.dummyCoordinators = [
    {
        _id: 'coord_mock_203',
        user: 'usr_mock_coord_001',
        name: 'Dr. Priya Ramaswamy',
        employeeId: 'EMP8042',
        department: 'Computer Science & Engineering',
        designation: 'Associate Professor & Internship Lead',
        phone: '+91 9876543222',
        assignedStudents: ['stud_mock_202'],
    },
];
exports.dummyOrganizations = [
    {
        _id: 'org_mock_909',
        user: 'usr_mock_org_001',
        name: 'TechCorp Solutions',
        industry: 'Information Technology & Software Services',
        website: 'https://techcorp.com',
        address: '42, Innovation Hub, Tech Park, Bangalore, KA, India',
        description: 'TechCorp Solutions builds state of the art enterprise software systems.',
        contactPerson: {
            name: 'Mr. Rohan Sharma',
            designation: 'Talent Acquisition Partner',
            email: 'hiring@techcorp.com',
            phone: '+91 9999888877',
        },
    },
];
exports.dummyInternships = [
    {
        _id: 'intern_mock_505',
        organization: 'org_mock_909',
        title: 'Full Stack React Developer Intern',
        description: 'We are looking for a Node.js & React developer to join our core product team.',
        skillsRequired: ['React.js', 'Node.js', 'Express', 'Mongoose', 'API Design'],
        durationWeeks: 12,
        location: 'Remote',
        stipend: 25000,
        status: 'open',
        applicantsCount: 5,
    },
    {
        _id: 'intern_mock_506',
        organization: 'org_mock_909',
        title: 'UI/UX Design Trainee',
        description: 'Collaborate with product designers to design interactive dashboards.',
        skillsRequired: ['Figma', 'Aesthetic Principles', 'Prototyping', 'CSS3'],
        durationWeeks: 8,
        location: 'Onsite (Bangalore)',
        stipend: 15000,
        status: 'open',
        applicantsCount: 2,
    },
];
exports.dummyApplications = [
    {
        _id: 'app_mock_303',
        student: 'stud_mock_202',
        internship: 'intern_mock_505',
        status: 'pending',
        coverLetter: 'I am excited about this role and believe my skills in React and Mongoose align perfectly.',
        appliedDate: new Date(),
    },
];
exports.dummyProgressReports = [
    {
        _id: 'rep_mock_404',
        student: 'stud_mock_202',
        coordinator: 'coord_mock_203',
        internship: 'intern_mock_505',
        weekNumber: 1,
        startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        endDate: new Date(),
        tasksCompleted: 'Configured project router, created initial model classes, and set up Express stubs.',
        challengesFaced: 'Had minor issues configuring TypeScript modules resolution.',
        hoursLogged: 40,
        status: 'pending',
    },
];
exports.dummyFeedbacks = [
    {
        _id: 'feed_mock_606',
        internship: 'intern_mock_505',
        student: 'stud_mock_202',
        submittedBy: 'usr_mock_org_001',
        targetRole: 'student',
        rating: 5,
        comments: 'Excellent responsiveness and code structure documentation.',
    },
];
exports.dummyNotifications = [
    {
        _id: 'notif_mock_707',
        user: 'usr_mock_stud_001',
        type: 'success',
        title: 'Profile Verified',
        message: 'Your profile registration has been successfully verified by the Coordinator.',
        isRead: false,
        createdAt: new Date(),
    },
];
