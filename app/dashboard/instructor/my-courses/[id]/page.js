"use client";

import { useState, useEffect } from "react";
import { getInstructorCourseDetails, getCourseEnrollments, getCourseFeedback } from "@/app/actions/instructor-courses";
import ClassProgressCards from "@/components/instructor/ClassProgressCards";
import CreateAssignmentModal from "@/components/instructor/CreateAssignmentModal";
import Link from "next/link";

export default function CourseDetailsPage({ params }) {
  const courseId = params.id;
  const [courseData, setCourseData] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState(null);

  useEffect(() => {
    loadCourseData();
  }, [courseId]);

  const loadCourseData = async () => {
    try {
      setLoading(true);
      const [courseDetails, enrollmentsData, feedbackData] = await Promise.all([
        getInstructorCourseDetails(courseId),
        getCourseEnrollments(courseId),
        getCourseFeedback(courseId),
      ]);

      setCourseData(courseDetails);
      setEnrollments(enrollmentsData);
      setFeedback(feedbackData);
    } catch (err) {
      console.error("Failed to load course data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAssignment = (lesson) => {
    setSelectedLesson(lesson);
    setShowAssignmentModal(true);
  };

  const handleAssignmentSuccess = () => {
    loadCourseData();
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="text-gray-600">Loading course details...</div>
      </div>
    );
  }

  if (!courseData) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
        Failed to load course details
      </div>
    );
  }

  const { course, stats } = courseData;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link href="/dashboard/instructor/my-courses" className="text-blue-600 hover:text-blue-700">
            ← Back to Courses
          </Link>
          <h2 className="mt-2 text-3xl font-bold text-gray-900">{course.title}</h2>
          <p className="mt-1 text-gray-600">{course.category}</p>
        </div>
      </div>

      {/* Class Progress Cards */}
      <ClassProgressCards stats={stats} />

      {/* Course Information */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Course Details */}
        <div className="lg:col-span-2 rounded-lg border bg-white p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Course Information</h3>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Description</label>
              <p className="mt-1 text-gray-700">{course.description}</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-gray-700">Status</label>
                <p className="mt-1">
                  <span
                    className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${
                      course.status === "PUBLISHED"
                        ? "bg-green-100 text-green-800"
                        : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {course.status}
                  </span>
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Price</label>
                <p className="mt-1 text-2xl font-bold text-blue-600">${course.price}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="rounded-lg border bg-white p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-2">
            <Link
              href={`/dashboard/instructor/my-courses/${courseId}/edit`}
              className="block rounded-lg bg-blue-600 px-4 py-2 text-center font-medium text-white hover:bg-blue-700"
            >
              Edit Course
            </Link>
            <button
              onClick={() => window.location.href = `/courses/${course.id}`}
              className="w-full rounded-lg border border-blue-600 px-4 py-2 font-medium text-blue-600 hover:bg-blue-50"
            >
              View as Student
            </button>
          </div>
        </div>
      </div>

      {/* Modules & Lessons */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Course Modules</h3>
        {course.modules.length === 0 ? (
          <div className="rounded-lg border border-dashed p-6 text-center text-gray-600">
            No modules created yet
          </div>
        ) : (
          course.modules.map((module) => (
            <div key={module.id} className="overflow-hidden rounded-lg border bg-white">
              <div className="border-b bg-gray-50 p-4">
                <h4 className="font-semibold text-gray-900">{module.title}</h4>
                <p className="text-sm text-gray-600">
                  {module.lessons.length} lesson{module.lessons.length !== 1 ? "s" : ""}
                </p>
              </div>
              <div className="divide-y">
                {module.lessons.map((lesson) => (
                  <div key={lesson.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{lesson.title}</p>
                        <p className="text-sm text-gray-600">
                          {lesson.assignments.length} assignment{lesson.assignments.length !== 1 ? "s" : ""}
                        </p>
                      </div>
                      <button
                        onClick={() => handleCreateAssignment(lesson)}
                        className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
                      >
                        + Add Assignment
                      </button>
                    </div>
                    {lesson.assignments.length > 0 && (
                      <div className="mt-3 space-y-2">
                        {lesson.assignments.map((assignment) => (
                          <div key={assignment.id} className="rounded bg-gray-50 p-2 text-sm">
                            <p className="font-medium text-gray-700">{assignment.title}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Student Feedback */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Student Feedback</h3>
        {feedback.length === 0 ? (
          <div className="rounded-lg border border-dashed p-6 text-center text-gray-600">
            No feedback yet
          </div>
        ) : (
          <div className="space-y-4">
            {feedback.map((review) => (
              <div key={review.id} className="rounded-lg border bg-white p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {review.user.image && (
                      <img
                        src={review.user.image}
                        alt={review.user.name}
                        className="h-8 w-8 rounded-full"
                      />
                    )}
                    <div>
                      <p className="font-medium text-gray-900">{review.user.name}</p>
                    </div>
                  </div>
                  <div className="text-yellow-500">
                    {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
                  </div>
                </div>
                <p className="text-gray-700">{review.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Assignment Modal */}
      {showAssignmentModal && selectedLesson && (
        <CreateAssignmentModal
          lessonId={selectedLesson.id}
          onClose={() => setShowAssignmentModal(false)}
          onSuccess={handleAssignmentSuccess}
        />
      )}
    </div>
  );
}
