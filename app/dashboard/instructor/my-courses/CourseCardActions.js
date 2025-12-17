"use client";

import { useState } from "react";
import { deleteCourse } from "@/app/actions/instructor-courses";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function CourseCardActions({ courseId, status }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this course?")) {
      return;
    }

    try {
      setDeleting(true);
      await deleteCourse(courseId);
      router.refresh();
    } catch (err) {
      alert("Error deleting course: " + err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="flex w-full flex-col gap-2">
      {/* See Details Button - Only enabled if published */}
      {status === "PUBLISHED" ? (
        <Link
          href={`/dashboard/instructor/my-courses/${courseId}`}
          className="flex-1 rounded bg-blue-100 px-3 py-2 text-center text-sm font-medium text-blue-700 hover:bg-blue-200"
        >
          See Details
        </Link>
      ) : (
        <button
          disabled
          className="flex-1 rounded bg-gray-100 px-3 py-2 text-center text-sm font-medium text-gray-400 cursor-not-allowed"
        >
          See Details
        </button>
      )}

      {/* Update Button */}
      <Link
        href={`/dashboard/instructor/my-courses/${courseId}/edit`}
        className="flex-1 rounded bg-blue-600 px-3 py-2 text-center text-sm font-medium text-white hover:bg-blue-700"
      >
        Update
      </Link>

      {/* Delete Button */}
      <button
        onClick={handleDelete}
        disabled={deleting}
        className="flex-1 rounded bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:bg-gray-400"
      >
        {deleting ? "Deleting..." : "Delete"}
      </button>
    </div>
  );
}
