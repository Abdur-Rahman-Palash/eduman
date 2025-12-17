"use client";

import { useState } from "react";
import { enrollCourse } from "@/app/actions/courses";
import { createCheckoutSession } from "@/app/actions/payments";
import { loadStripe } from "@stripe/js/pure";

export default function CourseEnrollButton({ courseId, userId, coursePrice }) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleEnroll = async () => {
    setIsLoading(true);
    setError("");

    try {
      // For free courses, directly enroll
      if (coursePrice === 0) {
        const result = await enrollCourse(courseId, userId);
        if (result.error) {
          setError(result.error);
        } else {
          window.location.href = `/courses/${courseId}/learn`;
        }
      } else {
        // For paid courses, create checkout session
        const checkoutResult = await createCheckoutSession(courseId, userId);
        if (checkoutResult.error) {
          setError(checkoutResult.error);
        } else {
          const stripe = await loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);
          await stripe.redirectToCheckout({ sessionId: checkoutResult.sessionId });
        }
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg mb-4 text-sm">{error}</div>}
      <button
        onClick={handleEnroll}
        disabled={isLoading}
        className="w-full px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
      >
        {isLoading ? "Processing..." : coursePrice === 0 ? "Enroll Free" : "Enroll Now"}
      </button>
    </>
  );
}
