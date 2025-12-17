"use client";

import { useState, useEffect } from "react";
import { getEnrolledCourses, checkUserReview } from "@/app/actions/student";
import TeachingEvaluationModal from "@/components/TeachingEvaluationModal";
import Image from "next/image";

export default function ReviewCoursesPage() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourseId, setSelectedCourseId] = useState(null);
  const [userReviews, setUserReviews] = useState({});

  useEffect(() => {
    loadEnrollments();
  }, []);

  const loadEnrollments = async () => {
    try {
      setLoading(true);
      const data = await getEnrollments();
      setEnrollments(data);

      // Load review status for each course
      for (const enrollment of data) {
        const review = await checkUserReview(enrollment.courseId);
        setUserReviews((prev) => ({
          ...prev,
          [enrollment.courseId]: review,
        }));
      }
    } catch (err) {
      console.error("Failed to load enrollments", err);
    } finally {
      setLoading(false);
    }
  };

  const getEnrollments = async () => {
    const response = await fetch("/api/student/enrollments");
    if (!response.ok) throw new Error("Failed to fetch enrollments");
    return response.json();
  };

  if (loading) {
    return <div className="flex justify-center py-12">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Review Your Courses</h2>
        <p className="mt-1 text-gray-600">
          Share your feedback with instructors and help other students
        </p>
      </div>

      {/* Courses Grid */}
      {enrollments.length === 0 ? (
        <div className="rounded-lg border-2 border-dashed border-gray-300 p-12 text-center">
          <p className="text-gray-600">No courses to review yet</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {enrollments.map((enrollment) => (
            <div
              key={enrollment.id}
              className="rounded-lg border bg-white p-6 hover:shadow-lg transition-shadow"
            >
              {/* Course Image */}
              {enrollment.course.image && (
                <div className="relative h-32 w-full overflow-hidden rounded mb-4">
                  <Image
                    src={enrollment.course.image}
                    alt={enrollment.course.title}
                    fill
                    className="object-cover"
                  />
                </div>
              )}

              {/* Course Info */}
              <h3 className="font-semibold text-gray-900 line-clamp-2">
                {enrollment.course.title}
              </h3>
              <p className="mt-1 text-sm text-gray-600">
                {enrollment.course.instructor.name}
              </p>

              {/* Review Status */}
              {userReviews[enrollment.courseId] ? (
                <div className="mt-4 p-3 rounded-lg bg-green-50 border border-green-200">
                  <p className="text-sm text-green-800">
                    ✓ You reviewed this course
                  </p>
                  <p className="text-xs text-green-700 mt-1">
                    Rating: {userReviews[enrollment.courseId].rating}/5
                  </p>
                </div>
              ) : (
                <button
                  onClick={() => setSelectedCourseId(enrollment.courseId)}
                  className="mt-4 w-full rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
                >
                  Write Review
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* TER Modal */}
      {selectedCourseId && (
        <TeachingEvaluationModal
          courseId={selectedCourseId}
          onClose={() => {
            setSelectedCourseId(null);
            loadEnrollments();
          }}
          initialReview={userReviews[selectedCourseId]}
        />
      )}
    </div>
  );
}
