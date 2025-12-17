"use client";

import { useState, useEffect } from "react";
import { getCourseProgress } from "@/app/actions/admin";

export default function CourseProgressPage({ params }) {
  const courseId = params.id;
  const [courseData, setCourseData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadProgress();
  }, [courseId]);

  const loadProgress = async () => {
    try {
      setLoading(true);
      const data = await getCourseProgress(courseId);
      setCourseData(data);
    } catch (err) {
      setError(err.message || "Failed to load course progress");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="text-gray-600">Loading course progress...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
        {error}
      </div>
    );
  }

  if (!courseData) {
    return (
      <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 text-yellow-800">
        No course data available
      </div>
    );
  }

  const { course, stats } = courseData;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">{course.title}</h2>
        <div className="mt-2 flex items-center gap-4">
          <span
            className={`inline-block rounded-full px-3 py-1 text-sm font-medium ${
              course.status === "PUBLISHED"
                ? "bg-green-100 text-green-800"
                : "bg-yellow-100 text-yellow-800"
            }`}
          >
            {course.status}
          </span>
          <p className="text-gray-600">Instructor: {course.instructor.name}</p>
        </div>
      </div>

      {/* Progress Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        {/* Total Enrollments */}
        <div className="rounded-lg border bg-white p-6">
          <div className="text-gray-600 text-sm font-medium">Total Enrollments</div>
          <div className="mt-2 text-3xl font-bold text-blue-600">
            {stats.totalEnrollments}
          </div>
        </div>

        {/* Total Modules */}
        <div className="rounded-lg border bg-white p-6">
          <div className="text-gray-600 text-sm font-medium">Modules</div>
          <div className="mt-2 text-3xl font-bold text-purple-600">
            {stats.totalModules}
          </div>
        </div>

        {/* Total Lessons */}
        <div className="rounded-lg border bg-white p-6">
          <div className="text-gray-600 text-sm font-medium">Lessons</div>
          <div className="mt-2 text-3xl font-bold text-green-600">
            {stats.totalLessons}
          </div>
        </div>

        {/* Total Assignments */}
        <div className="rounded-lg border bg-white p-6">
          <div className="text-gray-600 text-sm font-medium">Assignments</div>
          <div className="mt-2 text-3xl font-bold text-orange-600">
            {stats.totalAssignments}
          </div>
        </div>

        {/* Total Submissions */}
        <div className="rounded-lg border bg-white p-6">
          <div className="text-gray-600 text-sm font-medium">Submissions</div>
          <div className="mt-2 text-3xl font-bold text-red-600">
            {stats.totalSubmissions}
          </div>
        </div>
      </div>

      {/* Engagement Metrics */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Enrollment to Submission Rate */}
        <div className="rounded-lg border bg-white p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Engagement Metrics
          </h3>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Avg Submissions per Enrollment</span>
                <span className="font-medium text-gray-900">
                  {stats.totalEnrollments > 0
                    ? (stats.totalSubmissions / stats.totalEnrollments).toFixed(1)
                    : 0}
                </span>
              </div>
              <div className="h-2 rounded-full bg-gray-200">
                <div
                  className="h-2 rounded-full bg-blue-600"
                  style={{
                    width: `${
                      stats.totalEnrollments > 0
                        ? Math.min(
                            100,
                            (stats.totalSubmissions / stats.totalEnrollments) * 10
                          )
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Course Completeness</span>
                <span className="font-medium text-gray-900">
                  {stats.totalLessons > 0 ? "High" : "Setup Required"}
                </span>
              </div>
              <div className="h-2 rounded-full bg-gray-200">
                <div
                  className="h-2 rounded-full bg-green-600"
                  style={{
                    width: `${
                      stats.totalModules > 0 && stats.totalLessons > 0 ? 100 : 40
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Course Summary */}
        <div className="rounded-lg border bg-white p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Course Summary
          </h3>
          <div className="space-y-2 text-sm">
            <p>
              <span className="text-gray-600">Status:</span>
              <span className="ml-2 font-medium text-gray-900">{course.status}</span>
            </p>
            <p>
              <span className="text-gray-600">Instructor:</span>
              <span className="ml-2 font-medium text-gray-900">
                {course.instructor.name}
              </span>
            </p>
            <p>
              <span className="text-gray-600">Email:</span>
              <span className="ml-2 font-medium text-gray-900">
                {course.instructor.email}
              </span>
            </p>
            <p>
              <span className="text-gray-600">Course Structure:</span>
              <span className="ml-2 font-medium text-gray-900">
                {stats.totalModules} modules, {stats.totalLessons} lessons
              </span>
            </p>
            <p>
              <span className="text-gray-600">Learning Activities:</span>
              <span className="ml-2 font-medium text-gray-900">
                {stats.totalAssignments} assignments
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">
          Course Status & Recommendations
        </h3>
        <ul className="space-y-2 text-sm text-blue-800">
          {stats.totalEnrollments === 0 && (
            <li>✓ Course is set up but has no enrollments yet. Promote on homepage.</li>
          )}
          {stats.totalModules === 0 && (
            <li>⚠ Course has no modules yet. Instructor should create course content.</li>
          )}
          {stats.totalAssignments === 0 && (
            <li>⚠ Course has no assignments. Consider recommending to instructor.</li>
          )}
          {stats.totalEnrollments > 0 && stats.totalSubmissions === 0 && (
            <li>⚠ Students enrolled but no submissions yet. Check course engagement.</li>
          )}
          {stats.totalEnrollments > 0 &&
            stats.totalSubmissions > 0 &&
            stats.totalSubmissions / stats.totalEnrollments >= 1 && (
              <li>✓ Strong student engagement with course assignments.</li>
            )}
        </ul>
      </div>
    </div>
  );
}
