import { getEnrolledCourses } from "@/app/actions/student";
import Image from "next/image";
import Link from "next/link";

export const metadata = {
  title: "My Enrolled Courses | Student Dashboard",
  description: "View your enrolled courses",
};

export default async function MyEnrolledCoursesPage() {
  const enrollments = await getEnrolledCourses();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">My Enrolled Courses</h2>
        <p className="mt-1 text-gray-600">
          {enrollments.length} course{enrollments.length !== 1 ? "s" : ""} enrolled
        </p>
      </div>

      {/* Empty State */}
      {enrollments.length === 0 && (
        <div className="rounded-lg border-2 border-dashed border-gray-300 p-12 text-center">
          <div className="text-5xl mb-4">📚</div>
          <h3 className="text-lg font-semibold text-gray-900">No Courses Yet</h3>
          <p className="mt-2 text-gray-600">
            You haven't enrolled in any courses yet. Explore our catalog to get started!
          </p>
          <Link
            href="/courses"
            className="mt-4 inline-block rounded-lg bg-blue-600 px-6 py-2 font-medium text-white hover:bg-blue-700"
          >
            Browse Courses
          </Link>
        </div>
      )}

      {/* Courses Grid */}
      {enrollments.length > 0 && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {enrollments.map((enrollment) => (
            <div
              key={enrollment.id}
              className="overflow-hidden rounded-lg border bg-white shadow-sm hover:shadow-lg transition-shadow"
            >
              {/* Course Image */}
              {enrollment.course.image && (
                <div className="relative h-40 w-full overflow-hidden bg-gray-200">
                  <Image
                    src={enrollment.course.image}
                    alt={enrollment.course.title}
                    fill
                    className="object-cover"
                  />
                </div>
              )}

              {/* Course Details */}
              <div className="p-4">
                {/* Title */}
                <h3 className="font-semibold text-gray-900 line-clamp-2">
                  {enrollment.course.title}
                </h3>

                {/* Instructor */}
                <p className="mt-2 text-sm text-gray-600">
                  Instructor: <span className="font-medium">{enrollment.course.instructor.name}</span>
                </p>

                {/* Price */}
                {enrollment.course.price > 0 && (
                  <p className="mt-1 text-sm text-gray-600">
                    Price: <span className="font-medium">${enrollment.course.price}</span>
                  </p>
                )}

                {/* Progress Bar */}
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-gray-700">Progress</span>
                    <span className="text-xs text-gray-600">0%</span>
                  </div>
                  <div className="h-2 rounded-full bg-gray-200">
                    <div
                      className="h-2 rounded-full bg-blue-600"
                      style={{ width: "0%" }}
                    />
                  </div>
                </div>

                {/* Continue Button */}
                <Link
                  href={`/dashboard/student/my-enrollments/${enrollment.courseId}`}
                  className="mt-4 block w-full rounded-lg bg-blue-600 py-2 text-center font-medium text-white hover:bg-blue-700 transition-colors"
                >
                  Continue Course
                </Link>
              </div>

              {/* Status Badge */}
              <div className="border-t px-4 py-2">
                <span className="inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800">
                  {enrollment.status === "COMPLETED" ? "✓ Completed" : "In Progress"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
