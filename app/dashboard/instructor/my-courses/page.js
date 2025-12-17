import { getInstructorCourses } from "@/app/actions/instructor-courses";
import Image from "next/image";
import Link from "next/link";
import CourseCardActions from "@/components/instructor/CourseCardActions";

export const metadata = {
  title: "My Courses | Instructor Dashboard",
  description: "Manage your courses",
};

export default async function MyCoursesPage() {
  const courses = await getInstructorCourses();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">My Courses</h2>
          <p className="mt-1 text-gray-600">
            {courses.length} course{courses.length !== 1 ? "s" : ""} created
          </p>
        </div>
        <Link
          href="/dashboard/instructor/add-course"
          className="rounded-lg bg-blue-600 px-6 py-2 font-medium text-white hover:bg-blue-700"
        >
          + Add Course
        </Link>
      </div>

      {/* Empty State */}
      {courses.length === 0 && (
        <div className="rounded-lg border-2 border-dashed border-gray-300 p-12 text-center">
          <div className="text-5xl mb-4">📚</div>
          <h3 className="text-lg font-semibold text-gray-900">No Courses Yet</h3>
          <p className="mt-2 text-gray-600">
            Get started by creating your first course and sharing your knowledge!
          </p>
          <Link
            href="/dashboard/instructor/add-course"
            className="mt-4 inline-block rounded-lg bg-blue-600 px-6 py-2 font-medium text-white hover:bg-blue-700"
          >
            Create Your First Course
          </Link>
        </div>
      )}

      {/* Courses Grid */}
      {courses.length > 0 && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <div
              key={course.id}
              className="overflow-hidden rounded-lg border bg-white shadow-sm hover:shadow-lg transition-shadow"
            >
              {/* Course Image */}
              {course.image && (
                <div className="relative h-40 w-full overflow-hidden bg-gray-200">
                  <Image
                    src={course.image}
                    alt={course.title}
                    fill
                    className="object-cover"
                  />
                </div>
              )}

              {/* Course Details */}
              <div className="p-4">
                {/* Title */}
                <h3 className="font-semibold text-gray-900 line-clamp-2">
                  {course.title}
                </h3>

                {/* Price */}
                <p className="mt-2 text-lg font-bold text-blue-600">
                  ${course.price}
                </p>

                {/* Status Badge */}
                <div className="mt-3">
                  <span
                    className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${
                      course.status === "PUBLISHED"
                        ? "bg-green-100 text-green-800"
                        : course.status === "DRAFT"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {course.status === "PUBLISHED" ? "✓ Published" : course.status}
                  </span>
                </div>

                {/* Stats */}
                <div className="mt-4 border-t pt-4 text-xs text-gray-600 space-y-1">
                  <p>👥 {course._count.enrollments} student{course._count.enrollments !== 1 ? "s" : ""}</p>
                  <p>📚 {course._count.modules} module{course._count.modules !== 1 ? "s" : ""}</p>
                </div>

                {/* Actions */}
                <div className="mt-4 flex gap-2">
                  <CourseCardActions
                    courseId={course.id}
                    status={course.status}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
