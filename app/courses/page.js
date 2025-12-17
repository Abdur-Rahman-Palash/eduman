import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import DashboardNav from "@/app/components/dashboard/DashboardNav";
import CoursesClient from "./CoursesClient";
import { motion } from "framer-motion";

export const metadata = {
  title: "Browse Courses - EduManage",
};

export default async function CoursesPage({ searchParams }) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/signin");
  }

  const category = searchParams?.category || null;
  const level = searchParams?.level || null;
  const search = searchParams?.search || null;

  const categories = [
    "Technology",
    "Business",
    "Design",
    "Marketing",
    "Development",
    "Data Science",
    "Arts",
    "Health",
  ];

  const levels = ["BEGINNER", "INTERMEDIATE", "ADVANCED"];

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardNav session={session} />

      <main className="max-w-7xl mx-auto px-6 py-12">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="text-4xl font-bold text-gray-900 mb-8"
        >
          Browse Courses
        </motion.h1>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Filters */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="lg:col-span-1"
          >
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
              <h3 className="font-bold text-lg text-gray-900 mb-4">Filters</h3>

              {/* Category Filter */}
              <div className="mb-6">
                <label className="block font-semibold text-gray-700 mb-3">Category</label>
                <div className="space-y-2">
                  <Link href="/courses" className={`block text-sm ${!category ? "text-indigo-600 font-semibold" : "text-gray-600"} hover:text-indigo-600 transition`}>
                    All Categories
                  </Link>
                  {categories.map((cat) => (
                    <Link
                      key={cat}
                      href={`/courses?category=${cat}`}
                      className={`block text-sm ${category === cat ? "text-indigo-600 font-semibold" : "text-gray-600"} hover:text-indigo-600 transition`}
                    >
                      {cat}
                    </Link>
                  ))}
                </div>
              </div>

              {/* Level Filter */}
              <div className="mb-6">
                <label className="block font-semibold text-gray-700 mb-3">Level</label>
                <div className="space-y-2">
                  <Link href="/courses" className={`block text-sm ${!level ? "text-indigo-600 font-semibold" : "text-gray-600"} hover:text-indigo-600 transition`}>
                    All Levels
                  </Link>
                  {levels.map((lv) => (
                    <Link
                      key={lv}
                      href={`/courses?level=${lv}`}
                      className={`block text-sm ${level === lv ? "text-indigo-600 font-semibold" : "text-gray-600"} hover:text-indigo-600 transition`}
                    >
                      {lv}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Courses Grid */}
          <div className="lg:col-span-3">
            {search && (
              <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-800">
                  Showing results for: <span className="font-semibold">"{search}"</span>
                </p>
              </div>
            )}
            <CoursesClient initialFilters={{ category, level, search }} />
          </div>
        </div>
      </main>
    </div>
  );
}
