"use server";

import prisma from "@/lib/prisma";
import { hash, compare } from "bcryptjs";
import { signIn, signOut } from "next-auth/react";

/**
 * Register a new user
 */
export async function registerUser(formData) {
  try {
    const { email, password, name } = formData;

    // Validate input
    if (!email || !password || !name) {
      return { error: "Missing required fields" };
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return { error: "Invalid email format" };
    }

    // Validate password length
    if (password.length < 8) {
      return { error: "Password must be at least 8 characters" };
    }

    // Check database connection
    const dbUrl = process.env.DATABASE_URL || "";
    const isPlaceholder = /user:password|xxx|your-|example|^postgresql:\/\/localhost/i.test(dbUrl);
    if (isPlaceholder || !dbUrl || dbUrl.trim() === "") {
      return { 
        error: "Database is not configured. Please set DATABASE_URL in your .env file. See GET_DATABASE.md for setup instructions." 
      };
    }
    
    // Verify it's a PostgreSQL connection string
    if (!dbUrl.startsWith("postgresql://") && !dbUrl.startsWith("postgres://")) {
      return { 
        error: "Invalid DATABASE_URL format. It should start with 'postgresql://'. See GET_DATABASE.md for help." 
      };
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (existingUser) {
      return { error: "User with this email already exists" };
    }

    // Hash password
    const hashedPassword = await hash(password, 12);

    // Create user with STUDENT role by default
    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase().trim(),
        name: name.trim(),
        password: hashedPassword,
        role: "STUDENT",
      },
    });

    return { success: true, user: { id: user.id, email: user.email } };
  } catch (error) {
    console.error("Registration error:", error);
    
    // Provide more specific error messages
    if (error.code === "P2002") {
      return { error: "User with this email already exists" };
    }
    
    if (error.code === "P1001") {
      return { error: "Cannot reach database server. Please check your DATABASE_URL." };
    }
    
    if (error.message && error.message.includes("DATABASE_URL")) {
      return { error: error.message };
    }
    
    return { error: error.message || "Failed to register user. Please check your database connection." };
  }
}

/**
 * Update user profile
 */
export async function updateUserProfile(userId, formData) {
  try {
    if (!userId) {
      return { error: "User ID is required" };
    }

    const updateData = {};

    // Whitelist fields that can be updated
    const allowedFields = ["name", "bio", "image", "phone", "dateOfBirth", "address", "city", "state", "country", "zipCode"];
    
    for (const field of allowedFields) {
      if (field in formData) {
        updateData[field] = formData[field];
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
    });

    return { success: true, user: updatedUser };
  } catch (error) {
    console.error("Profile update error:", error);
    return { error: "Failed to update profile" };
  }
}

/**
 * Change user password
 */
export async function changePassword(userId, oldPassword, newPassword) {
  try {
    if (!userId || !oldPassword || !newPassword) {
      return { error: "Missing required fields" };
    }

    // Get user with password
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { password: true },
    });

    if (!user) {
      return { error: "User not found" };
    }

    // Verify old password
    const isValid = await compare(oldPassword, user.password);
    if (!isValid) {
      return { error: "Current password is incorrect" };
    }

    // Hash new password
    const hashedPassword = await hash(newPassword, 12);

    // Update password
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    return { success: true, message: "Password changed successfully" };
  } catch (error) {
    console.error("Password change error:", error);
    return { error: "Failed to change password" };
  }
}

/**
 * Get user profile
 */
export async function getUserProfile(userId) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        image: true,
        role: true,
        bio: true,
        phone: true,
        dateOfBirth: true,
        address: true,
        city: true,
        state: true,
        country: true,
        zipCode: true,
        createdAt: true,
      },
    });

    return { success: true, user };
  } catch (error) {
    console.error("Get profile error:", error);
    return { error: "Failed to fetch profile" };
  }
}

/**
 * Change user role (admin only)
 */
export async function changeUserRole(targetUserId, newRole, adminUserId) {
  try {
    // Verify admin user
    const adminUser = await prisma.user.findUnique({
      where: { id: adminUserId },
    });

    if (!adminUser || !["SUPER_ADMIN", "ADMIN"].includes(adminUser.role)) {
      return { error: "Unauthorized" };
    }

    const validRoles = ["SUPER_ADMIN", "ADMIN", "INSTRUCTOR", "STUDENT"];
    if (!validRoles.includes(newRole)) {
      return { error: "Invalid role" };
    }

    // Prevent changing SUPER_ADMIN role
    if (adminUser.role !== "SUPER_ADMIN" && newRole === "SUPER_ADMIN") {
      return { error: "Only SUPER_ADMIN can assign SUPER_ADMIN role" };
    }

    const updatedUser = await prisma.user.update({
      where: { id: targetUserId },
      data: { role: newRole },
    });

    return { success: true, user: updatedUser };
  } catch (error) {
    console.error("Role change error:", error);
    return { error: "Failed to change user role" };
  }
}

/**
 * Logout user
 */
export async function logoutUser() {
  try {
    await signOut({ redirect: false });
    return { success: true };
  } catch (error) {
    console.error("Logout error:", error);
    return { error: "Failed to logout" };
  }
}

/**
 * Get user stats
 */
export async function getUserStats(userId) {
  try {
    const enrollments = await prisma.enrollment.count({
      where: { userId },
    });

    const progress = await prisma.lessonProgress.count({
      where: { userId, isCompleted: true },
    });

    const certificates = await prisma.certificate.count({
      where: { userId },
    });

    return {
      success: true,
      stats: {
        enrollments,
        completedLessons: progress,
        certificates,
      },
    };
  } catch (error) {
    console.error("Get stats error:", error);
    return { error: "Failed to fetch stats" };
  }
}
