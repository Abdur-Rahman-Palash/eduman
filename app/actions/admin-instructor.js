"use server";

import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function getPendingApplications() {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  // Check if user is admin
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });

  if (!["SUPER_ADMIN", "ADMIN"].includes(user?.role)) {
    throw new Error("Unauthorized - Admin only");
  }

  const applications = await prisma.instructorApplication.findMany({
    where: { status: "PENDING" },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          image: true,
        },
      },
    },
    orderBy: { appliedAt: "asc" },
  });

  return applications;
}

export async function getApplicationById(applicationId) {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  // Check if user is admin
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });

  if (!["SUPER_ADMIN", "ADMIN"].includes(user?.role)) {
    throw new Error("Unauthorized - Admin only");
  }

  const application = await prisma.instructorApplication.findUnique({
    where: { id: applicationId },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          image: true,
        },
      },
    },
  });

  return application;
}

export async function approveApplication(applicationId) {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  // Check if user is admin
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });

  if (!["SUPER_ADMIN", "ADMIN"].includes(user?.role)) {
    throw new Error("Unauthorized - Admin only");
  }

  const application = await prisma.instructorApplication.findUnique({
    where: { id: applicationId },
  });

  if (!application) {
    throw new Error("Application not found");
  }

  if (application.status !== "PENDING") {
    throw new Error("Only pending applications can be approved");
  }

  // Update application status and assign instructor role
  const [updatedApp, updatedUser] = await Promise.all([
    prisma.instructorApplication.update({
      where: { id: applicationId },
      data: {
        status: "APPROVED",
        reviewedAt: new Date(),
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
    }),
    prisma.user.update({
      where: { id: application.userId },
      data: { role: "INSTRUCTOR" },
    }),
  ]);

  // TODO: Send approval email notification
  // await sendInstructorApprovalEmail(updatedUser.email, updatedUser.name);

  return {
    success: true,
    application: updatedApp,
    message: `${updatedUser.name} has been approved as an instructor.`,
  };
}

export async function rejectApplication(applicationId, rejectionReason) {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  // Check if user is admin
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });

  if (!["SUPER_ADMIN", "ADMIN"].includes(user?.role)) {
    throw new Error("Unauthorized - Admin only");
  }

  const application = await prisma.instructorApplication.findUnique({
    where: { id: applicationId },
  });

  if (!application) {
    throw new Error("Application not found");
  }

  if (application.status !== "PENDING") {
    throw new Error("Only pending applications can be rejected");
  }

  if (!rejectionReason?.trim()) {
    throw new Error("Rejection reason is required");
  }

  const updatedApp = await prisma.instructorApplication.update({
    where: { id: applicationId },
    data: {
      status: "REJECTED",
      rejectionReason: rejectionReason.trim(),
      reviewedAt: new Date(),
    },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
        },
      },
    },
  });

  // TODO: Send rejection email notification
  // await sendInstructorRejectionEmail(updatedApp.user.email, updatedApp.user.name, rejectionReason);

  return {
    success: true,
    application: updatedApp,
    message: `Application has been rejected.`,
  };
}

export async function getAllApplications(status = null) {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  // Check if user is admin
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });

  if (!["SUPER_ADMIN", "ADMIN"].includes(user?.role)) {
    throw new Error("Unauthorized - Admin only");
  }

  const where = status ? { status } : {};

  const applications = await prisma.instructorApplication.findMany({
    where,
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          image: true,
        },
      },
    },
    orderBy: { appliedAt: "desc" },
  });

  return applications;
}
