"use server";

import stripe from "@/lib/stripe";
import prisma from "@/lib/prisma";

/**
 * Create checkout session for course purchase
 */
export async function createCheckoutSession(courseId, userId) {
  try {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: { instructor: true },
    });

    if (!course) {
      return { error: "Course not found" };
    }

    if (!course.isPaid || course.price === 0) {
      return { error: "This course is free" };
    }

    // Check if already enrolled
    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
    });

    if (enrollment) {
      return { error: "Already enrolled in this course" };
    }

    // Get or create stripe customer
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    let stripeCustomerId = user.stripeCustomerId;

    if (!stripeCustomerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name,
        metadata: { userId },
      });
      stripeCustomerId = customer.id;

      // Update user with stripe customer id
      await prisma.user.update({
        where: { id: userId },
        data: { stripeCustomerId },
      });
    }

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      customer: stripeCustomerId,
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: course.currency.toLowerCase(),
            product_data: {
              name: course.title,
              description: course.description,
              images: course.image ? [course.image] : [],
            },
            unit_amount: course.price,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/courses/${courseId}?payment=success`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/courses/${courseId}?payment=canceled`,
      metadata: {
        courseId,
        userId,
      },
    });

    return { success: true, sessionId: session.id };
  } catch (error) {
    console.error("Checkout session error:", error);
    return { error: "Failed to create checkout session" };
  }
}

/**
 * Create subscription checkout session
 */
export async function createSubscriptionCheckout(priceId, userId) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return { error: "User not found" };
    }

    let stripeCustomerId = user.stripeCustomerId;

    if (!stripeCustomerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name,
        metadata: { userId },
      });
      stripeCustomerId = customer.id;

      await prisma.user.update({
        where: { id: userId },
        data: { stripeCustomerId },
      });
    }

    const session = await stripe.checkout.sessions.create({
      customer: stripeCustomerId,
      payment_method_types: ["card"],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: "subscription",
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?subscription=success`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/pricing?subscription=canceled`,
    });

    return { success: true, sessionId: session.id };
  } catch (error) {
    console.error("Subscription checkout error:", error);
    return { error: "Failed to create subscription" };
  }
}

/**
 * Handle webhook events from Stripe
 */
export async function handleStripeWebhook(event) {
  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;

        if (session.mode === "payment") {
          // Handle course purchase
          const { courseId, userId } = session.metadata;

          if (courseId && userId) {
            // Create enrollment
            await prisma.enrollment.create({
              data: { userId, courseId },
            });

            // Update enrollment count
            await prisma.course.update({
              where: { id: courseId },
              data: { enrollmentCount: { increment: 1 } },
            });

            // Record payment
            await prisma.payment.create({
              data: {
                userId,
                courseId,
                stripePaymentIntentId: session.payment_intent,
                amount: session.amount_total,
                currency: session.currency,
                status: "COMPLETED",
              },
            });
          }
        } else if (session.mode === "subscription") {
          // Handle subscription
          const { customer } = session;

          await prisma.subscription.update({
            where: { stripeCustomerId: customer },
            data: {
              stripeSubscriptionId: session.subscription,
              status: "ACTIVE",
            },
          });
        }
        break;
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object;

        const statusMap = {
          active: "ACTIVE",
          past_due: "PAST_DUE",
          canceled: "CANCELED",
          paused: "PAUSED",
        };

        await prisma.subscription.update({
          where: { stripeSubscriptionId: subscription.id },
          data: {
            status: statusMap[subscription.status] || "ACTIVE",
            currentPeriodStart: new Date(subscription.current_period_start * 1000),
            currentPeriodEnd: new Date(subscription.current_period_end * 1000),
          },
        });
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object;

        await prisma.subscription.update({
          where: { stripeSubscriptionId: subscription.id },
          data: {
            status: "CANCELED",
            canceledAt: new Date(),
          },
        });
        break;
      }
    }

    return { success: true };
  } catch (error) {
    console.error("Webhook handling error:", error);
    return { error: "Webhook processing failed" };
  }
}
