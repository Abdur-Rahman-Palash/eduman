import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import Link from "next/link";

export default async function AdminDashboardLayout({ children }) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  // Check if user is admin
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true, name: true, image: true },
  });

  if (!["SUPER_ADMIN", "ADMIN"].includes(user?.role)) {
    redirect("/dashboard");
  }

  const navItems = [
    {
      label: "Teacher Requests",
      href: "/admin/teacher-requests",
      icon: "📋",
    },
    {
      label: "Users",
      href: "/admin/users",
      icon: "👥",
    },
    {
      label: "All Courses",
      href: "/admin/courses",
      icon: "📚",
    },
    {
      label: "Profile",
      href: "/admin/profile",
      icon: "👤",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-white shadow-sm">
        <div className="flex items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-sm text-gray-600">Welcome back, {user?.name}!</p>
          </div>
          <div className="flex items-center gap-4">
            {user?.image && (
              <img
                src={user.image}
                alt={user.name}
                className="h-10 w-10 rounded-full"
              />
            )}
            <div>
              <p className="font-medium text-gray-900">{user?.name}</p>
              <p className="text-sm text-gray-600">{session.user.email}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <nav className="hidden w-64 border-r bg-white p-6 lg:block">
          <div className="space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 rounded-lg px-4 py-2 text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors"
              >
                <span className="text-xl">{item.icon}</span>
                <span className="font-medium">{item.label}</span>
              </Link>
            ))}
          </div>

          {/* Admin Info */}
          <div className="mt-8 rounded-lg bg-red-50 p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Admin Info</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <p>Role: <span className="font-medium text-gray-900">{user?.role}</span></p>
              <p>Status: <span className="font-medium text-green-600">✓ Active</span></p>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
