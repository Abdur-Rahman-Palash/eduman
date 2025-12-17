import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getInstructorApplicationStatus, getCourseCategories } from "@/app/actions/instructor";
import InstructorApplicationForm from "@/components/teach/InstructorApplicationForm";

export const metadata = {
  title: "Teach on EduManage",
  description: "Apply to become an instructor on EduManage and share your knowledge with thousands of students.",
};

export default async function TeachPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/auth/signin");
  }

  const { isInstructor, application } = await getInstructorApplicationStatus();
  const categories = await getCourseCategories();

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Teach on EduManage</h1>
          <p className="mt-2 text-lg text-gray-600">
            Share your expertise and inspire learners worldwide
          </p>
        </div>

        {/* Already Instructor */}
        {isInstructor && (
          <div className="rounded-lg border border-blue-200 bg-blue-50 p-6">
            <h2 className="text-xl font-semibold text-blue-900">Welcome, Instructor!</h2>
            <p className="mt-2 text-blue-800">
              You are already an approved instructor. You can now create and manage courses.
            </p>
            <div className="mt-4 flex gap-2">
              <a
                href="/dashboard/instructor"
                className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
              >
                Go to Dashboard
              </a>
              <a
                href="/dashboard/instructor/create-course"
                className="rounded-md border border-blue-600 px-4 py-2 font-medium text-blue-600 hover:bg-blue-50"
              >
                Create Course
              </a>
            </div>
          </div>
        )}

        {/* Pending Application */}
        {!isInstructor && application?.status === "PENDING" && (
          <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-6">
            <h2 className="text-xl font-semibold text-yellow-900">Application Under Review</h2>
            <p className="mt-2 text-yellow-800">
              Your application is currently being reviewed by our admin team. You'll be notified once a decision is made.
            </p>
            <div className="mt-4 space-y-2 text-sm text-yellow-700">
              <p><strong>Applied:</strong> {new Date(application.appliedAt).toLocaleDateString()}</p>
              <p><strong>Category:</strong> {application.category}</p>
              <p><strong>Experience:</strong> {application.experienceLevel}</p>
            </div>
          </div>
        )}

        {/* Rejected Application */}
        {!isInstructor && application?.status === "REJECTED" && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-6 mb-8">
            <h2 className="text-xl font-semibold text-red-900">Application Rejected</h2>
            {application.rejectionReason && (
              <p className="mt-2 text-red-800">
                <strong>Reason:</strong> {application.rejectionReason}
              </p>
            )}
            <p className="mt-2 text-sm text-red-700">
              You can submit a new application below if you'd like to reapply.
            </p>
          </div>
        )}

        {/* Application Form */}
        {!isInstructor && application?.status !== "PENDING" && (
          <div className="space-y-6">
            <div className="rounded-lg bg-white p-8 shadow-sm">
              <h2 className="mb-2 text-xl font-semibold text-gray-900">
                {application?.status === "REJECTED" ? "Reapply as Instructor" : "Apply to Become an Instructor"}
              </h2>
              <p className="mb-6 text-gray-600">
                Fill out the form below to apply. Our team will review your application and get back to you within 48 hours.
              </p>

              <InstructorApplicationForm
                categories={categories}
                currentName={session.user.name || ""}
                currentEmail={session.user.email || ""}
                currentImage={session.user.image || ""}
              />
            </div>

            {/* Requirements */}
            <div className="rounded-lg bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Instructor Requirements</h3>
              <ul className="space-y-2 text-gray-700">
                <li className="flex items-start gap-3">
                  <span className="mt-1 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600 text-sm font-semibold">✓</span>
                  <span>Expertise in your chosen category</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-1 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600 text-sm font-semibold">✓</span>
                  <span>Ability to create engaging course content</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-1 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600 text-sm font-semibold">✓</span>
                  <span>Professional profile with clear credentials</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-1 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600 text-sm font-semibold">✓</span>
                  <span>Commitment to student success</span>
                </li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
