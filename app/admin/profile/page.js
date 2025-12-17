import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";

export const metadata = {
  title: "My Profile | Admin Dashboard",
  description: "View and manage your admin profile",
};

export default async function AdminProfilePage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      name: true,
      email: true,
      image: true,
      role: true,
      createdAt: true,
      bio: true,
      phone: true,
    },
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">My Profile</h2>
        <p className="mt-1 text-gray-600">Your admin account information</p>
      </div>

      {/* Profile Card */}
      <div className="rounded-lg border bg-white p-8">
        <div className="space-y-6">
          {/* Profile Section */}
          <div className="flex items-center gap-6">
            {user?.image && (
              <img
                src={user.image}
                alt={user.name}
                className="h-24 w-24 rounded-full object-cover"
              />
            )}
            <div>
              <h3 className="text-2xl font-bold text-gray-900">{user?.name}</h3>
              <p className="mt-1 text-gray-600">{user?.email}</p>
              <span className="mt-2 inline-block rounded-full bg-red-100 px-3 py-1 text-sm font-medium text-red-800">
                {user?.role}
              </span>
            </div>
          </div>

          {/* User Information Grid */}
          <div className="grid gap-6 md:grid-cols-2">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <p className="mt-1 rounded-lg bg-gray-50 px-4 py-2 text-gray-900">
                {user?.email}
              </p>
            </div>

            {/* Role */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Role</label>
              <p className="mt-1 rounded-lg bg-gray-50 px-4 py-2 text-gray-900">
                {user?.role}
              </p>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Phone</label>
              <p className="mt-1 rounded-lg bg-gray-50 px-4 py-2 text-gray-900">
                {user?.phone || "Not provided"}
              </p>
            </div>

            {/* Member Since */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Member Since</label>
              <p className="mt-1 rounded-lg bg-gray-50 px-4 py-2 text-gray-900">
                {new Date(user?.createdAt || Date.now()).toLocaleDateString()}
              </p>
            </div>

            {/* Bio */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700">Bio</label>
              <p className="mt-1 rounded-lg bg-gray-50 px-4 py-2 text-gray-900">
                {user?.bio || "No bio provided"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Admin Permissions */}
      <div className="rounded-lg border bg-white p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Admin Permissions</h3>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-lg">✓</span>
            <span className="text-gray-700">Manage teacher applications</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg">✓</span>
            <span className="text-gray-700">Approve/Reject courses</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg">✓</span>
            <span className="text-gray-700">Manage user roles and permissions</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg">✓</span>
            <span className="text-gray-700">View dashboard analytics</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg">✓</span>
            <span className="text-gray-700">Monitor course progress</span>
          </div>
        </div>
      </div>

      {/* Account Settings */}
      <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-6">
        <h3 className="text-lg font-semibold text-yellow-900 mb-2">Note</h3>
        <p className="text-sm text-yellow-800">
          To edit your profile information, please contact the system administrator or use your account settings page.
        </p>
      </div>
    </div>
  );
}
