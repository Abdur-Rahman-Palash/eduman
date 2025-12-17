"use client";

import { useState, useEffect } from "react";
import { getAllCourses, approveCourse, rejectCourse, getCourseProgress } from "@/app/actions/admin";
import Link from "next/link";

export default function AllCoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(null);
  const [statusFilter, setStatusFilter] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    pages: 0,
  });
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejectingId, setRejectingId] = useState(null);

  useEffect(() => {
    loadCourses();
  }, [currentPage, statusFilter]);

  const loadCourses = async () => {
    try {
      setLoading(true);
      const data = await getAllCourses(statusFilter, currentPage);
      setCourses(data.courses);
      setPagination({
        total: data.total,
        pages: data.pages,
      });
    } catch (err) {
      alert("Error loading courses: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (courseId) => {
    if (!window.confirm("Approve this course?")) {
      return;
    }

    try {
      setProcessing(courseId);
      await approveCourse(courseId);
      loadCourses();
      alert("Course approved!");
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (courseId) => {
    if (!rejectionReason.trim()) {
      alert("Please provide a rejection reason");
      return;
    }

    if (!window.confirm("Reject this course?")) {
      return;
    }

    try {
      setProcessing(courseId);
      await rejectCourse(courseId, rejectionReason);
      loadCourses();
      setRejectingId(null);
      setRejectionReason("");
      alert("Course rejected.");
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      setProcessing(null);
    }
  };

  if (loading && courses.length === 0) {
    return (
      <div className="flex justify-center py-12">
        <div className="text-gray-600">Loading courses...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">All Courses</h2>
        <p className="mt-1 text-gray-600">Manage and approve courses</p>
      </div>

      {/* Status Filter */}
      <div className="flex gap-2">
        <button
          onClick={() => {
            setStatusFilter(null);
            setCurrentPage(1);
          }}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${
            statusFilter === null
              ? "bg-blue-600 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          All
        </button>
        <button
          onClick={() => {
            setStatusFilter("DRAFT");
            setCurrentPage(1);
          }}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${
            statusFilter === "DRAFT"
              ? "bg-yellow-600 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          Draft
        </button>
        <button
          onClick={() => {
            setStatusFilter("PUBLISHED");
            setCurrentPage(1);
          }}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${
            statusFilter === "PUBLISHED"
              ? "bg-green-600 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          Published
        </button>
      </div>

      {/* Courses Table */}
      {courses.length === 0 ? (
        <div className="rounded-lg border-2 border-dashed border-gray-300 p-12 text-center">
          <p className="text-gray-600">No courses found</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border bg-white">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Title</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Instructor</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Price</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Created</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr key={course.id} className="border-b hover:bg-gray-50">
                  <td className="px-6 py-3 font-medium text-gray-900">{course.title}</td>
                  <td className="px-6 py-3 text-sm text-gray-600">
                    {course.instructor.name}
                  </td>
                  <td className="px-6 py-3 text-sm">
                    <span
                      className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${
                        course.status === "PUBLISHED"
                          ? "bg-green-100 text-green-800"
                          : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {course.status}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-sm text-gray-600">
                    ${course.price}
                  </td>
                  <td className="px-6 py-3 text-sm text-gray-600">
                    {new Date(course.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-3">
                    <div className="flex gap-2">
                      {course.status === "DRAFT" ? (
                        <>
                          <button
                            onClick={() => handleApprove(course.id)}
                            disabled={processing === course.id}
                            className="rounded bg-green-600 px-3 py-1 text-sm text-white hover:bg-green-700 disabled:bg-gray-400"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => setRejectingId(course.id)}
                            disabled={processing === course.id}
                            className="rounded bg-red-600 px-3 py-1 text-sm text-white hover:bg-red-700 disabled:bg-gray-400"
                          >
                            Reject
                          </button>
                        </>
                      ) : (
                        <Link
                          href={`/admin/courses/${course.id}`}
                          className="rounded bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-700"
                        >
                          Progress
                        </Link>
                      )}
                    </div>

                    {/* Rejection Reason Modal */}
                    {rejectingId === course.id && (
                      <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
                        <div className="w-96 rounded-lg bg-white p-6 shadow-lg">
                          <h3 className="text-lg font-semibold text-gray-900 mb-4">Reject Course</h3>
                          <textarea
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            placeholder="Reason for rejection..."
                            className="w-full rounded border border-gray-300 p-3 text-sm"
                            rows={4}
                          />
                          <div className="mt-4 flex gap-2">
                            <button
                              onClick={() => handleReject(course.id)}
                              disabled={processing === course.id || !rejectionReason.trim()}
                              className="flex-1 rounded bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700 disabled:bg-gray-400"
                            >
                              Reject
                            </button>
                            <button
                              onClick={() => {
                                setRejectingId(null);
                                setRejectionReason("");
                              }}
                              className="flex-1 rounded border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="rounded border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-500"
          >
            Previous
          </button>

          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`rounded px-3 py-2 text-sm font-medium ${
                currentPage === page
                  ? "bg-blue-600 text-white"
                  : "border border-gray-300 text-gray-700 hover:bg-gray-50"
              }`}
            >
              {page}
            </button>
          ))}

          <button
            onClick={() => setCurrentPage((p) => Math.min(pagination.pages, p + 1))}
            disabled={currentPage === pagination.pages}
            className="rounded border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-500"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
