"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
const User_js_1 = require("../models/User.js");
const Student_js_1 = require("../models/Student.js");
const FacultyCoordinator_js_1 = require("../models/FacultyCoordinator.js");
const Organization_js_1 = require("../models/Organization.js");
const Internship_js_1 = require("../models/Internship.js");
const Application_js_1 = require("../models/Application.js");
const ProgressReport_js_1 = require("../models/ProgressReport.js");
const FileMetadata_js_1 = require("../models/FileMetadata.js");
dotenv_1.default.config();
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/simp';
const runSeed = async () => {
    try {
        console.log('Connecting to database...');
        await mongoose_1.default.connect(MONGODB_URI);
        console.log('Database connected successfully.');
        // 1. Clear existing data
        console.log('Clearing existing database collections...');
        await User_js_1.User.deleteMany({});
        await Student_js_1.Student.deleteMany({});
        await FacultyCoordinator_js_1.FacultyCoordinator.deleteMany({});
        await Organization_js_1.Organization.deleteMany({});
        await Internship_js_1.Internship.deleteMany({});
        await Application_js_1.Application.deleteMany({});
        await ProgressReport_js_1.ProgressReport.deleteMany({});
        await FileMetadata_js_1.FileMetadata.deleteMany({});
        console.log('Database cleared.');
        // 2. Generate 3 Faculty Coordinators
        console.log('Generating Faculty Coordinators...');
        const coordinatorsData = [
            { name: 'Dr. Sarah Jenkins', email: 'sarah.jenkins@university.edu', empId: 'FAC001', dept: 'Computer Science', desig: 'Professor' },
            { name: 'Dr. Michael Chen', email: 'michael.chen@university.edu', empId: 'FAC002', dept: 'Information Technology', desig: 'Associate Professor' },
            { name: 'Prof. David Miller', email: 'david.miller@university.edu', empId: 'FAC003', dept: 'Electronics Engineering', desig: 'Assistant Professor' }
        ];
        const coordinators = [];
        for (const coord of coordinatorsData) {
            const user = await User_js_1.User.create({
                email: coord.email,
                passwordHash: 'password123',
                role: 'coordinator'
            });
            const profile = await FacultyCoordinator_js_1.FacultyCoordinator.create({
                user: user._id,
                name: coord.name,
                employeeId: coord.empId,
                department: coord.dept,
                designation: coord.desig,
                phone: '9876543210',
                assignedStudents: []
            });
            coordinators.push(profile);
        }
        console.log(`Created ${coordinators.length} Faculty Coordinators.`);
        // 3. Generate 5 Recruiting Organizations
        console.log('Generating Organizations...');
        const orgsData = [
            { name: 'TechCorp Solutions', email: 'hr@techcorp.com', industry: 'Software Development', website: 'https://techcorp.com' },
            { name: 'Alpha Analytics', email: 'hiring@alphaanalytics.com', industry: 'Data Science & Analytics', website: 'https://alphaanalytics.com' },
            { name: 'CloudNet Systems', email: 'talent@cloudnet.io', industry: 'Cloud Computing & DevOps', website: 'https://cloudnet.io' },
            { name: 'CyberShield Sec', email: 'careers@cybershield.net', industry: 'Cybersecurity', website: 'https://cybershield.net' },
            { name: 'DesignStudio LLC', email: 'jobs@designstudio.design', industry: 'UX/UI Design', website: 'https://designstudio.design' }
        ];
        const organizations = [];
        for (const org of orgsData) {
            const user = await User_js_1.User.create({
                email: org.email,
                passwordHash: 'password123',
                role: 'organization'
            });
            const profile = await Organization_js_1.Organization.create({
                user: user._id,
                name: org.name,
                industry: org.industry,
                website: org.website,
                description: `Premium partner focused on hiring smart interns in ${org.industry}.`,
                contactPerson: {
                    name: 'Talent Acquisition Manager',
                    designation: 'HR Representative',
                    email: org.email,
                    phone: '1234567890'
                }
            });
            organizations.push(profile);
        }
        console.log(`Created ${organizations.length} Organizations.`);
        // 4. Generate 20 Students
        console.log('Generating Students...');
        const students = [];
        const departments = ['Computer Science', 'Information Technology', 'Electronics Engineering'];
        for (let i = 1; i <= 20; i++) {
            const dept = departments[i % departments.length];
            const coordinator = coordinators[i % coordinators.length];
            const rollNo = `2023CS${1000 + i}`;
            const user = await User_js_1.User.create({
                email: `student${i}@simp.edu`,
                passwordHash: 'password123',
                role: 'student'
            });
            const profile = await Student_js_1.Student.create({
                user: user._id,
                name: `Student Intern ${i}`,
                studentId: rollNo,
                department: dept,
                phone: `99988877${i.toString().padStart(2, '0')}`,
                cgpa: parseFloat((7.5 + (i * 0.12) % 2.5).toFixed(2)),
                skills: ['React', 'Node.js', 'JavaScript', 'MongoDB', 'CSS'].slice(0, 3 + (i % 3)),
                bio: `Hardworking ${dept} student searching for a summer internship to gain industrial experience.`,
                assignedCoordinator: coordinator._id,
                resumeUrl: `/uploads/mock-resume-${i}.pdf`,
                placementStatus: 'unplaced'
            });
            // Update coordinator's assigned students list
            coordinator.assignedStudents.push(profile._id);
            await coordinator.save();
            students.push(profile);
        }
        console.log(`Created ${students.length} Students.`);
        // 5. Generate 15 Internships
        console.log('Generating Internships...');
        const internshipTitles = [
            { title: 'Frontend Developer Intern', desc: 'Work on building highly interactive web dashboards with React.' },
            { title: 'Backend Node.js Trainee', desc: 'Help scale our REST APIs, microservices, and database pipelines.' },
            { title: 'Full Stack Web Developer', desc: 'Participate in complete agile lifecycles using Node.js & React.' },
            { title: 'Data Analyst Intern', desc: 'Wrangle huge datasets, build analytical pipelines, and draw insights.' },
            { title: 'Cloud Infrastructure Associate', desc: 'Deploy cloud setups and manage CI/CD automations using Docker.' },
            { title: 'Cybersecurity Junior Consultant', desc: 'Perform penetration testing and configure secure corporate firewalls.' }
        ];
        const internships = [];
        for (let i = 0; i < 15; i++) {
            const org = organizations[i % organizations.length];
            const titleObj = internshipTitles[i % internshipTitles.length];
            const status = i < 10 ? 'open' : i < 13 ? 'filled' : 'closed';
            const internship = await Internship_js_1.Internship.create({
                organization: org._id,
                title: titleObj.title,
                description: titleObj.desc,
                skillsRequired: ['React', 'Node.js', 'MongoDB', 'Cloud'].slice(0, 2 + (i % 3)),
                durationWeeks: 12 + (i % 5) * 2,
                location: i % 3 === 0 ? 'Remote' : i % 3 === 1 ? 'Onsite' : 'Hybrid',
                stipend: status === 'open' ? 15000 + (i % 5) * 2000 : 0,
                status,
                applicantsCount: 0
            });
            internships.push(internship);
        }
        console.log(`Created ${internships.length} Internships.`);
        // 6. Generate 30 Applications
        console.log('Generating Applications...');
        let applicationCount = 0;
        const appliedPairs = new Set();
        // Let's place the first 10 students directly by setting their status to 'accepted'
        for (let i = 0; i < 10; i++) {
            const student = students[i];
            const internship = internships[i % internships.length];
            const pairKey = `${student._id}-${internship._id}`;
            if (!appliedPairs.has(pairKey)) {
                appliedPairs.add(pairKey);
                const application = await Application_js_1.Application.create({
                    student: student._id,
                    internship: internship._id,
                    status: 'accepted',
                    coverLetter: 'I am highly interested in this internship because it matches my technological competencies.',
                    appliedDate: new Date(Date.now() - (15 - i) * 24 * 60 * 60 * 1000),
                    reviewedDate: new Date(Date.now() - (14 - i) * 24 * 60 * 60 * 1000),
                    feedback: 'Excellent resume and screening test results.'
                });
                // Place student
                student.currentInternship = internship._id;
                student.placementStatus = 'placed';
                await student.save();
                internship.applicantsCount += 1;
                await internship.save();
                applicationCount++;
            }
        }
        // Now generate 20 other applications with pending/rejected status for other students
        for (let i = 10; i < 20; i++) {
            const student = students[i];
            for (let j = 0; j < 2; j++) {
                const internship = internships[(i + j * 3) % internships.length];
                // Skip if this internship is filled/closed
                if (internship.status !== 'open')
                    continue;
                const pairKey = `${student._id}-${internship._id}`;
                if (!appliedPairs.has(pairKey)) {
                    appliedPairs.add(pairKey);
                    const status = (i + j) % 2 === 0 ? 'pending' : 'rejected';
                    const application = await Application_js_1.Application.create({
                        student: student._id,
                        internship: internship._id,
                        status,
                        coverLetter: 'Applying for this role as I would like to gain practical industry insights.',
                        appliedDate: new Date(Date.now() - j * 2 * 24 * 60 * 60 * 1000),
                        feedback: status === 'rejected' ? 'Position already filled or requirements mismatched.' : undefined
                    });
                    if (student.placementStatus === 'unplaced') {
                        student.placementStatus = 'applied';
                        await student.save();
                    }
                    internship.applicantsCount += 1;
                    await internship.save();
                    applicationCount++;
                }
            }
        }
        console.log(`Created ${applicationCount} Applications.`);
        // 7. Generate 20 Progress Reports
        console.log('Generating Progress Reports...');
        let reportCount = 0;
        // Generate reports for the placed students (students 0 to 9)
        for (let i = 0; i < 10; i++) {
            const student = students[i];
            const coordinator = student.assignedCoordinator;
            const internship = student.currentInternship;
            if (!internship || !coordinator)
                continue;
            // Submit reports for week 1 and week 2
            for (let w = 1; w <= 2; w++) {
                const status = w === 1 ? 'approved' : 'pending';
                const submissionDate = new Date(Date.now() - (3 - w) * 7 * 24 * 60 * 60 * 1000);
                await ProgressReport_js_1.ProgressReport.create({
                    student: student._id,
                    coordinator,
                    internship,
                    weekNumber: w,
                    startDate: new Date(submissionDate.getTime() - 7 * 24 * 60 * 60 * 1000),
                    endDate: submissionDate,
                    tasksCompleted: `Completed tasks for week ${w}: worked on core business features and resolved schema validations.`,
                    challengesFaced: `Faced challenges dealing with complex cross-origin API tokens and state changes.`,
                    hoursLogged: 40,
                    status,
                    comments: status === 'approved' ? 'Good progress. Code compiles cleanly.' : undefined,
                    submissionDate
                });
                reportCount++;
            }
        }
        console.log(`Created ${reportCount} Progress Reports.`);
        // 8. Generate seed file metadata (for document uploads demonstration)
        console.log('Generating Mock File Metadata...');
        for (let i = 0; i < 5; i++) {
            const student = students[i];
            await FileMetadata_js_1.FileMetadata.create({
                user: student.user,
                filename: `mock-resume-${i}.pdf`,
                originalName: `Resume_Student_${i}.pdf`,
                mimetype: 'application/pdf',
                size: 204800,
                category: 'resume',
                url: `/uploads/mock-resume-${i}.pdf`
            });
            await FileMetadata_js_1.FileMetadata.create({
                user: student.user,
                filename: `mock-offer-${i}.pdf`,
                originalName: `OfferLetter_Org_${i}.pdf`,
                mimetype: 'application/pdf',
                size: 312000,
                category: 'offer_letter',
                url: `/uploads/mock-offer-${i}.pdf`
            });
        }
        console.log('Mock File Metadata created.');
        console.log('Database seeding completed successfully!');
        process.exit(0);
    }
    catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};
runSeed();
