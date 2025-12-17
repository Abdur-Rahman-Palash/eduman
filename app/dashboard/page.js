import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import DashboardNav from "@/app/components/dashboard/DashboardNav";
import { getUserEnrollments } from "@/app/actions/courses";
import { getCourses } from "@/app/actions/courses";

export const metadata = {
  title: "Dashboard - EduManage",
};

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/signin");
  }

  const enrollmentsResult = await getUserEnrollments(session.user.id);
  const enrollments = enrollmentsResult.enrollments || [];
  
  const coursesResult = await getCourses({ limit: 4 });
  const courses = coursesResult.courses || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardNav session={session} />

      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Welcome Section */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Welcome back, {session.user.name}!
          </h1>
          <p className="text-lg text-gray-600">
            {session.user.role === "STUDENT" && "Continue learning and explore new courses"}
            {session.user.role === "INSTRUCTOR" && "Manage your courses and track student progress"}
            {["SUPER_ADMIN", "ADMIN"].includes(session.user.role) && "Manage the platform and users"}
          </p>
        </div>

        {/* Role-based sections */}
        {session.user.role === "STUDENT" && (
          <>
            {/* My Courses */}
            {enrollments.length > 0 ? (
              <div className="mb-12">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">My Courses</h2>
                  <Link href="/courses" className="text-indigo-600 font-semibold hover:text-indigo-800">
                    Browse More →
                  </Link>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {enrollments.map((enrollment) => (
                    <div key={enrollment.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition">
                      {enrollment.course.image && (
                        <img src={enrollment.course.image} alt={enrollment.course.title} className="w-full h-40 object-cover" />
                      )}
                      <div className="p-6">
                        <h3 className="font-bold text-lg text-gray-900 mb-2">{enrollment.course.title}</h3>
                        <p className="text-gray-600 text-sm mb-4">By {enrollment.course.instructor.name}</p>
                        <div className="mb-4">
                          <div className="flex justify-between text-sm mb-1">
                            <span className="font-semibold text-gray-700">Progress</span>
                            <span className="text-gray-600">{Math.round(enrollment.progress)}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div className="bg-indigo-600 h-2 rounded-full" style={{ width: `${enrollment.progress}%` }}></div>
                          </div>
                        </div>
                        <Link href={`/courses/${enrollment.course.id}`} className="w-full block text-center px-4 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700">
                          Continue
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-8 mb-12 text-center">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">You haven't enrolled in any courses yet</h2>
                <p className="text-gray-600 mb-6">Start learning by browsing our available courses</p>
                <Link href="/courses" className="inline-block px-8 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700">
                  Browse Courses
                </Link>
              </div>
            )}

            {/* Featured Courses */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Featured Courses</h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {courses.map((course) => (
                  <div key={course.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition">
                    {course.image && (
                      <img src={course.image} alt={course.title} className="w-full h-32 object-cover" />
                    )}
                    <div className="p-4">
                      <h3 className="font-bold text-gray-900 mb-2">{course.title}</h3>
                      <p className="text-sm text-gray-600 mb-3">{course.instructor.name}</p>
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-semibold text-gray-700">
                          {course.price === 0 ? "Free" : `$${(course.price / 100).toFixed(2)}`}
                        </span>
                        <span className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-600">
                          {course._count.enrollments} students
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {session.user.role === "INSTRUCTOR" && (
          <div className="grid md:grid-cols-3 gap-6">
            <Link href="/instructor/courses" className="bg-white p-8 rounded-lg shadow-md hover:shadow-lg transition text-center">
              <div className="text-4xl mb-4">📚</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">My Courses</h3>
              <p className="text-gray-600">Manage your courses and content</p>
            </Link>
            <Link href="/instructor/students" className="bg-white p-8 rounded-lg shadow-md hover:shadow-lg transition text-center">
              <div className="text-4xl mb-4">👥</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Students</h3>
              <p className="text-gray-600">Track student progress</p>
            </Link>
            <Link href="/instructor/analytics" className="bg-white p-8 rounded-lg shadow-md hover:shadow-lg transition text-center">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Analytics</h3>
              <p className="text-gray-600">View detailed insights</p>
            </Link>
          </div>
        )}

        {["SUPER_ADMIN", "ADMIN"].includes(session.user.role) && (
          <div className="grid md:grid-cols-4 gap-6">
            <Link href="/admin/users" className="bg-white p-8 rounded-lg shadow-md hover:shadow-lg transition text-center">
              <div className="text-4xl mb-4">👤</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Users</h3>
              <p className="text-gray-600">Manage users and roles</p>
            </Link>
            <Link href="/admin/courses" className="bg-white p-8 rounded-lg shadow-md hover:shadow-lg transition text-center">
              <div className="text-4xl mb-4">📚</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Courses</h3>
              <p className="text-gray-600">Review and moderate</p>
            </Link>
            <Link href="/admin/payments" className="bg-white p-8 rounded-lg shadow-md hover:shadow-lg transition text-center">
              <div className="text-4xl mb-4">💳</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Payments</h3>
              <p className="text-gray-600">Transaction history</p>
            </Link>
            <Link href="/admin/analytics" className="bg-white p-8 rounded-lg shadow-md hover:shadow-lg transition text-center">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Analytics</h3>
              <p className="text-gray-600">Platform insights</p>
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
