import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import InstructorApplicationsList from "@/components/admin/InstructorApplicationsList";

export const metadata = {
  title: "Instructor Applications | Admin",
  description: "Manage instructor applications",
};

export default async function AdminInstructorApplicationsPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  // Check if user is admin
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });

  if (!["SUPER_ADMIN", "ADMIN"].includes(user?.role)) {
    redirect("/dashboard");
  }

  // Get statistics
  const [pendingCount, approvedCount, rejectedCount] = await Promise.all([
    prisma.instructorApplication.count({ where: { status: "PENDING" } }),
    prisma.instructorApplication.count({ where: { status: "APPROVED" } }),
    prisma.instructorApplication.count({ where: { status: "REJECTED" } }),
  ]);

  return (
    <div className="space-y-8 py-8 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Instructor Applications</h1>
        <p className="mt-2 text-gray-600">Review and manage instructor applications</p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border bg-white p-6">
          <p className="text-sm text-gray-600">Pending</p>
          <p className="mt-2 text-3xl font-bold text-yellow-600">{pendingCount}</p>
        </div>
        <div className="rounded-lg border bg-white p-6">
          <p className="text-sm text-gray-600">Approved</p>
          <p className="mt-2 text-3xl font-bold text-green-600">{approvedCount}</p>
        </div>
        <div className="rounded-lg border bg-white p-6">
          <p className="text-sm text-gray-600">Rejected</p>
          <p className="mt-2 text-3xl font-bold text-red-600">{rejectedCount}</p>
        </div>
      </div>

      {/* Applications Table */}
      <div className="rounded-lg border bg-white shadow-sm">
        <div className="border-b p-6">
          <h2 className="text-lg font-semibold text-gray-900">Pending Applications</h2>
        </div>
        <div className="p-6">
          <InstructorApplicationsList />
        </div>
      </div>
    </div>
  );
}
