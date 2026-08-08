import { User, IUser } from '../models/User';
import { Student } from '../models/Student';
import { FacultyCoordinator } from '../models/FacultyCoordinator';
import { Organization } from '../models/Organization';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';

interface RegisterInput {
  email: string;
  password: UserPassword; // clear text password
  role: 'student' | 'coordinator' | 'organization' | 'admin';
  name: string;
  // Student fields
  studentId?: string;
  department?: string;
  cgpa?: string;
  // Coordinator fields
  employeeId?: string;
  designation?: string;
  // Organization fields
  companyName?: string;
  industry?: string;
  website?: string;
}

type UserPassword = string;

export class AuthService {
  static async register(input: RegisterInput) {
    const { email, password, role, name } = input;

    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new Error('Email is already registered');
    }

    // Role-specific unique checks
    if (role === 'student' && input.studentId) {
      const existingStudent = await Student.findOne({ studentId: input.studentId });
      if (existingStudent) {
        throw new Error('Student ID is already registered');
      }
    } else if (role === 'coordinator' && input.employeeId) {
      const existingCoord = await FacultyCoordinator.findOne({ employeeId: input.employeeId });
      if (existingCoord) {
        throw new Error('Employee ID is already registered');
      }
    }

    // Create Base User
    // Note: User model pre-save hook hashes passwordHash field
    const user = new User({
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
        const student = new Student({
          user: user._id,
          name,
          studentId: input.studentId || `STU_${Date.now()}`,
          department: input.department || 'General',
          cgpa: input.cgpa ? Number(input.cgpa) : undefined,
          placementStatus: 'unplaced'
        });
        await student.save();
      } else if (role === 'coordinator') {
        const coordinator = new FacultyCoordinator({
          user: user._id,
          name,
          employeeId: input.employeeId || `EMP_${Date.now()}`,
          department: input.department || 'General',
          designation: input.designation || 'Coordinator'
        });
        await coordinator.save();
      } else if (role === 'organization') {
        const organizationName = input.companyName || name;
        const organization = new Organization({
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
    } catch (err: any) {
      // Rollback user creation if profile creation fails
      await User.findByIdAndDelete(user._id);
      throw err;
    }

    return {
      id: user._id,
      email: user.email,
      role: user.role,
      name
    };
  }

  static async login(email: string, password: UserPassword) {
    const user = await User.findOne({ email });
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
      const student = await Student.findOne({ user: user._id });
      if (student) name = student.name;
    } else if (user.role === 'coordinator') {
      const coordinator = await FacultyCoordinator.findOne({ user: user._id });
      if (coordinator) name = coordinator.name;
    } else if (user.role === 'organization') {
      const org = await Organization.findOne({ user: user._id });
      if (org) name = org.name;
    } else if (user.role === 'admin') {
      name = 'System Administrator';
    }

    const payload = {
      id: user._id.toString(),
      email: user.email,
      role: user.role
    };

    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken({ id: user._id.toString() });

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

  static async refresh(token: string) {
    try {
      const decoded = verifyRefreshToken(token) as { id: string };
      
      const user = await User.findById(decoded.id);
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

      const accessToken = generateAccessToken(payload);
      return { token: accessToken };
    } catch (err) {
      throw new Error('Invalid refresh token');
    }
  }
}
