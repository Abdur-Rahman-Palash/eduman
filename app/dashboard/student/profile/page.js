import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import Link from "next/link";

export const metadata = {
  title: "My Profile | Student Dashboard",
  description: "View and manage your profile",
};

export default async function ProfilePage() {
  const session = await auth();

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      name: true,
      email: true,
      image: true,
      bio: true,
      phone: true,
      dateOfBirth: true,
      address: true,
      city: true,
      state: true,
      country: true,
      zipCode: true,
    },
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">My Profile</h2>
        <p className="mt-1 text-gray-600">Manage your account information</p>
      </div>

      {/* Profile Card */}
      <div className="rounded-lg border bg-white p-8">
        <div className="space-y-6">
          {/* Profile Picture */}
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
            </div>
          </div>

          {/* Profile Information */}
          <div className="grid gap-6 md:grid-cols-2">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Name</label>
              <p className="mt-1 rounded-lg bg-gray-50 px-4 py-2 text-gray-900">
                {user?.name}
              </p>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <p className="mt-1 rounded-lg bg-gray-50 px-4 py-2 text-gray-900">
                {user?.email}
              </p>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Phone</label>
              <p className="mt-1 rounded-lg bg-gray-50 px-4 py-2 text-gray-900">
                {user?.phone || "Not provided"}
              </p>
            </div>

            {/* Date of Birth */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Date of Birth
              </label>
              <p className="mt-1 rounded-lg bg-gray-50 px-4 py-2 text-gray-900">
                {user?.dateOfBirth
                  ? new Date(user.dateOfBirth).toLocaleDateString()
                  : "Not provided"}
              </p>
            </div>

            {/* Address */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700">Address</label>
              <p className="mt-1 rounded-lg bg-gray-50 px-4 py-2 text-gray-900">
                {user?.address || "Not provided"}
              </p>
            </div>

            {/* City */}
            <div>
              <label className="block text-sm font-medium text-gray-700">City</label>
              <p className="mt-1 rounded-lg bg-gray-50 px-4 py-2 text-gray-900">
                {user?.city || "Not provided"}
              </p>
            </div>

            {/* State */}
            <div>
              <label className="block text-sm font-medium text-gray-700">State</label>
              <p className="mt-1 rounded-lg bg-gray-50 px-4 py-2 text-gray-900">
                {user?.state || "Not provided"}
              </p>
            </div>

            {/* Country */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Country</label>
              <p className="mt-1 rounded-lg bg-gray-50 px-4 py-2 text-gray-900">
                {user?.country || "Not provided"}
              </p>
            </div>

            {/* Zip Code */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Zip Code</label>
              <p className="mt-1 rounded-lg bg-gray-50 px-4 py-2 text-gray-900">
                {user?.zipCode || "Not provided"}
              </p>
            </div>

            {/* Bio */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700">Bio</label>
              <p className="mt-1 rounded-lg bg-gray-50 px-4 py-2 text-gray-900">
                {user?.bio || "Not provided"}
              </p>
            </div>
          </div>

          {/* Edit Button */}
          <div className="pt-4 border-t">
            <Link
              href="/dashboard/student/profile/edit"
              className="inline-block rounded-lg bg-blue-600 px-6 py-2 font-medium text-white hover:bg-blue-700"
            >
              Edit Profile
            </Link>
          </div>
        </div>
      </div>

      {/* Account Info */}
      <div className="rounded-lg border bg-white p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Account Information</h3>
        <div className="space-y-3 text-sm text-gray-600">
          <p>Account Type: <span className="font-medium text-gray-900">Student</span></p>
          <p>Member Since: <span className="font-medium text-gray-900">{new Date(session.user.createdAt || Date.now()).toLocaleDateString()}</span></p>
        </div>
      </div>
    </div>
  );
}
