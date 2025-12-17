"use server";

import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";

/**
 * Get student orders/payments
 */
export async function getStudentOrders(userId) {
  try {
    const session = await auth();
    
    if (!session?.user?.id || session.user.id !== userId) {
      return { error: "Unauthorized" };
    }

    const orders = await prisma.payment.findMany({
      where: { userId },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            image: true,
            instructor: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return { success: true, orders };
  } catch (error) {
    console.error("Get student orders error:", error);
    return { error: "Failed to fetch orders" };
  }
}

/**
 * Get single order details
 */
export async function getOrderDetails(orderId, userId) {
  try {
    const session = await auth();
    
    if (!session?.user?.id || session.user.id !== userId) {
      return { error: "Unauthorized" };
    }

    const order = await prisma.payment.findFirst({
      where: {
        id: orderId,
        userId,
      },
      include: {
        course: {
          include: {
            instructor: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
        user: {
          select: {
            name: true,
            email: true,
            address: true,
            city: true,
            state: true,
            country: true,
            zipCode: true,
          },
        },
      },
    });

    if (!order) {
      return { error: "Order not found" };
    }

    return { success: true, order };
  } catch (error) {
    console.error("Get order details error:", error);
    return { error: "Failed to fetch order details" };
  }
}
