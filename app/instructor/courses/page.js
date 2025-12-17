import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import DashboardNav from "@/app/components/dashboard/DashboardNav";

export const metadata = {
  title: "My Courses - Instructor Dashboard",
};

export default async function InstructorCoursesPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/signin");
  }

  if (!["SUPER_ADMIN", "ADMIN", "INSTRUCTOR"].includes(session.user.role)) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardNav session={session} />

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900">My Courses</h1>
          <Link href="/instructor/courses/create" className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700">
            Create Course
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-600 text-lg mb-4">You haven't created any courses yet.</p>
          <p className="text-gray-500 mb-6">Start by creating your first course to share your knowledge with students.</p>
          <Link href="/instructor/courses/create" className="inline-block px-8 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700">
            Create Your First Course
          </Link>
        </div>
      </main>
    </div>
  );
}
