"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const User_js_1 = require("../models/User.js");
const Student_js_1 = require("../models/Student.js");
const FacultyCoordinator_js_1 = require("../models/FacultyCoordinator.js");
const Organization_js_1 = require("../models/Organization.js");
const jwt_js_1 = require("../utils/jwt.js");
class AuthService {
    static async register(input) {
        const { email, password, role, name } = input;
        // Check if email already exists
        const existingUser = await User_js_1.User.findOne({ email });
        if (existingUser) {
            throw new Error('Email is already registered');
        }
        // Role-specific unique checks
        if (role === 'student' && input.studentId) {
            const existingStudent = await Student_js_1.Student.findOne({ studentId: input.studentId });
            if (existingStudent) {
                throw new Error('Student ID is already registered');
            }
        }
        else if (role === 'coordinator' && input.employeeId) {
            const existingCoord = await FacultyCoordinator_js_1.FacultyCoordinator.findOne({ employeeId: input.employeeId });
            if (existingCoord) {
                throw new Error('Employee ID is already registered');
            }
        }
        // Create Base User
        // Note: User model pre-save hook hashes passwordHash field
        const user = new User_js_1.User({
            email,
            passwordHash: password,
            role,
            isActive: true,
            isVerified: false
        });
        await user.save();
        // Create Role-Specific Profiles
        try {
            if (role === 'student') {
                const student = new Student_js_1.Student({
                    user: user._id,
                    name,
                    studentId: input.studentId || `STU_${Date.now()}`,
                    department: input.department || 'General',
                    cgpa: input.cgpa ? Number(input.cgpa) : undefined,
                    placementStatus: 'unplaced'
                });
                await student.save();
            }
            else if (role === 'coordinator') {
                const coordinator = new FacultyCoordinator_js_1.FacultyCoordinator({
                    user: user._id,
                    name,
                    employeeId: input.employeeId || `EMP_${Date.now()}`,
                    department: input.department || 'General',
                    designation: input.designation || 'Coordinator'
                });
                await coordinator.save();
            }
            else if (role === 'organization') {
                const organizationName = input.companyName || name;
                const organization = new Organization_js_1.Organization({
                    user: user._id,
                    name: organizationName,
                    industry: input.industry || 'Technology',
                    website: input.website || '',
                    contactPerson: {
                        name: name,
                        designation: 'Hiring Representative',
                        email: email,
                        phone: '0000000000'
                    }
                });
                await organization.save();
            }
        }
        catch (err) {
            // Rollback user creation if profile creation fails
            await User_js_1.User.findByIdAndDelete(user._id);
            throw err;
        }
        return {
            id: user._id,
            email: user.email,
            role: user.role,
            name
        };
    }
    static async login(email, password) {
        const user = await User_js_1.User.findOne({ email });
        if (!user) {
            throw new Error('Invalid email or password');
        }
        if (!user.isActive) {
            throw new Error('User account is deactivated');
        }
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            throw new Error('Invalid email or password');
        }
        // Find user name from profile
        let name = 'User';
        if (user.role === 'student') {
            const student = await Student_js_1.Student.findOne({ user: user._id });
            if (student)
                name = student.name;
        }
        else if (user.role === 'coordinator') {
            const coordinator = await FacultyCoordinator_js_1.FacultyCoordinator.findOne({ user: user._id });
            if (coordinator)
                name = coordinator.name;
        }
        else if (user.role === 'organization') {
            const org = await Organization_js_1.Organization.findOne({ user: user._id });
            if (org)
                name = org.name;
        }
        else if (user.role === 'admin') {
            name = 'System Administrator';
        }
        const payload = {
            id: user._id.toString(),
            email: user.email,
            role: user.role
        };
        const accessToken = (0, jwt_js_1.generateAccessToken)(payload);
        const refreshToken = (0, jwt_js_1.generateRefreshToken)({ id: user._id.toString() });
        return {
            token: accessToken,
            refreshToken,
            user: {
                id: user._id,
                email: user.email,
                role: user.role,
                name
            }
        };
    }
    static async refresh(token) {
        try {
            const decoded = (0, jwt_js_1.verifyRefreshToken)(token);
            const user = await User_js_1.User.findById(decoded.id);
            if (!user) {
                throw new Error('User not found');
            }
            if (!user.isActive) {
                throw new Error('User account is deactivated');
            }
            const payload = {
                id: user._id.toString(),
                email: user.email,
                role: user.role
            };
            const accessToken = (0, jwt_js_1.generateAccessToken)(payload);
            return { token: accessToken };
        }
        catch (err) {
            throw new Error('Invalid refresh token');
        }
    }
}
exports.AuthService = AuthService;
