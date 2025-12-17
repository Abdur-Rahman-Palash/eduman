import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Link from "next/link";
import DashboardNav from "@/app/components/dashboard/DashboardNav";
import { getCourseDetail, getUserEnrollments } from "@/app/actions/courses";
import CourseEnrollButton from "@/app/components/courses/CourseEnrollButton";

export async function generateMetadata({ params }) {
  const result = await getCourseDetail(params.id);
  const course = result.course;

  return {
    title: `${course?.title} - EduManage`,
    description: course?.description,
    openGraph: {
      title: course?.title,
      description: course?.description,
      images: course?.image ? [{ url: course.image }] : [],
    },
  };
}

export default async function CourseDetailPage({ params }) {
  const session = await getServerSession(authOptions);
  const result = await getCourseDetail(params.id);

  if (result.error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <DashboardNav session={session} />
        <div className="max-w-7xl mx-auto px-6 py-12">
          <p className="text-lg text-red-600">{result.error}</p>
          <Link href="/courses" className="text-indigo-600 hover:text-indigo-800 font-semibold mt-4 inline-block">
            Back to Courses
          </Link>
        </div>
      </div>
    );
  }

  const course = result.course;
  let isEnrolled = false;

  if (session) {
    const enrollmentsResult = await getUserEnrollments(session.user.id);
    isEnrolled = enrollmentsResult.enrollments?.some((e) => e.courseId === course.id) || false;
  }

  const totalLessons = course.modules.reduce((acc, mod) => acc + mod.lessons.length, 0);
  const totalDuration = course.modules.reduce(
    (acc, mod) => acc + (mod.duration || 0),
    0
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardNav session={session} />

      <main className="max-w-7xl mx-auto">
        {/* Hero Section */}
        {course.image && (
          <div className="w-full h-96 bg-gray-300 relative overflow-hidden">
            <img src={course.image} alt={course.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent"></div>
          </div>
        )}

        <div className="px-6 py-12">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">{course.title}</h1>

              <div className="flex items-center gap-6 mb-6">
                <div className="flex items-center gap-2">
                  <img
                    src={course.instructor.image || "https://via.placeholder.com/40"}
                    alt={course.instructor.name}
                    className="w-10 h-10 rounded-full"
                  />
                  <div>
                    <p className="font-semibold text-gray-900">{course.instructor.name}</p>
                    <p className="text-sm text-gray-600">Instructor</p>
                  </div>
                </div>

                {course.rating > 0 && (
                  <div className="flex items-center gap-1">
                    <span className="text-yellow-400">★</span>
                    <span className="font-semibold">{course.rating.toFixed(1)}</span>
                    <span className="text-gray-600 text-sm">({course.ratingCount} ratings)</span>
                  </div>
                )}

                <div className="text-gray-600">
                  <span className="font-semibold">{course._count.enrollments}</span> students
                </div>
              </div>

              {/* Description */}
              <div className="mb-12">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">About this course</h2>
                <p className="text-gray-700 leading-relaxed text-lg">{course.description}</p>
              </div>

              {/* Course Content */}
              <div className="mb-12">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Course Content</h2>
                <div className="space-y-4">
                  {course.modules.map((module, idx) => (
                    <div key={module.id} className="border border-gray-200 rounded-lg overflow-hidden">
                      <button className="w-full px-6 py-4 bg-gray-50 hover:bg-gray-100 text-left font-semibold text-gray-900 flex justify-between items-center">
                        <span>
                          Section {idx + 1}: {module.title}
                        </span>
                        <span className="text-gray-600">▼</span>
                      </button>
                      <div className="px-6 py-4 space-y-2">
                        {module.lessons.map((lesson) => (
                          <div key={lesson.id} className="flex items-start gap-3 py-2">
                            <span className="text-gray-400 text-lg">▸</span>
                            <div className="flex-1">
                              <p className="text-gray-900 font-medium">{lesson.title}</p>
                              <p className="text-sm text-gray-600">
                                {lesson.type} {lesson.duration ? `• ${lesson.duration} min` : ""}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reviews Section */}
              {course._count.feedback > 0 && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Student Reviews</h2>
                  <div className="space-y-4">
                    {/* Placeholder for reviews - would be populated from course.feedback */}
                    <p className="text-gray-600">Read {course._count.feedback} student reviews</p>
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-lg p-8 sticky top-24">
                {/* Price and Enrollment */}
                <div className="mb-6">
                  <p className="text-4xl font-bold text-indigo-600 mb-4">
                    {course.price === 0 ? "Free" : `$${(course.price / 100).toFixed(2)}`}
                  </p>

                  {session && !isEnrolled && (
                    <CourseEnrollButton courseId={course.id} userId={session.user.id} coursePrice={course.price} />
                  )}

                  {isEnrolled && (
                    <Link href={`/courses/${course.id}/learn`} className="w-full block text-center px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700">
                      Continue Learning
                    </Link>
                  )}

                  {!session && (
                    <Link href={`/auth/signin?callbackUrl=/courses/${course.id}`} className="w-full block text-center px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700">
                      Sign In to Enroll
                    </Link>
                  )}
                </div>

                {/* Course Info */}
                <div className="space-y-4 pt-6 border-t border-gray-200">
                  <div className="flex justify-between">
                    <span className="text-gray-700">Level</span>
                    <span className="font-semibold text-gray-900">{course.level}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-700">Students</span>
                    <span className="font-semibold text-gray-900">{course._count.enrollments}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-700">Lessons</span>
                    <span className="font-semibold text-gray-900">{totalLessons}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-700">Duration</span>
                    <span className="font-semibold text-gray-900">{totalDuration}+ hours</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-700">Category</span>
                    <span className="font-semibold text-gray-900">{course.category}</span>
                  </div>
                </div>

                {/* Share Buttons */}
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <p className="text-sm text-gray-700 mb-4">Share this course</p>
                  <div className="flex gap-2">
                    <button className="flex-1 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm font-medium text-gray-700">
                      Twitter
                    </button>
                    <button className="flex-1 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm font-medium text-gray-700">
                      Facebook
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
