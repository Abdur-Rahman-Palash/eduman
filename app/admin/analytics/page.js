import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import DashboardNav from "@/app/components/dashboard/DashboardNav";

export const metadata = {
  title: "Platform Analytics - Admin Panel",
};

export default async function AdminAnalyticsPage() {
  const session = await getServerSession(authOptions);

  if (!session || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardNav session={session} />

      <main className="max-w-7xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Platform Analytics</h1>

        <div className="grid md:grid-cols-4 gap-6 mb-12">
          <div className="bg-white rounded-lg shadow-md p-6">
            <p className="text-gray-600 text-sm font-semibold mb-2">Total Users</p>
            <p className="text-4xl font-bold text-indigo-600">1,234</p>
            <p className="text-xs text-gray-500 mt-2">↑ 12% from last month</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <p className="text-gray-600 text-sm font-semibold mb-2">Active Courses</p>
            <p className="text-4xl font-bold text-green-600">42</p>
            <p className="text-xs text-gray-500 mt-2">↑ 5% from last month</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <p className="text-gray-600 text-sm font-semibold mb-2">Total Revenue</p>
            <p className="text-4xl font-bold text-blue-600">$12,450</p>
            <p className="text-xs text-gray-500 mt-2">↑ 24% from last month</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <p className="text-gray-600 text-sm font-semibold mb-2">Enrollments</p>
            <p className="text-4xl font-bold text-purple-600">8,923</p>
            <p className="text-xs text-gray-500 mt-2">↑ 18% from last month</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Revenue Trend</h2>
            <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
              <p className="text-gray-500">Chart placeholder - integrate Chart.js or Recharts</p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">User Growth</h2>
            <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
              <p className="text-gray-500">Chart placeholder - integrate Chart.js or Recharts</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
