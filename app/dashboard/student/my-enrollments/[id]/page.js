"use client";

import { useState, useEffect } from "react";
import { getCourseAssignments, submitAssignment } from "@/app/actions/student";
import Image from "next/image";

export default function CourseProgressPage({ params }) {
  const courseId = params.id;
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(null);
  const [error, setError] = useState("");
  const [expandedAssignments, setExpandedAssignments] = useState({});
  const [submissionData, setSubmissionData] = useState({});

  useEffect(() => {
    loadAssignments();
  }, [courseId]);

  const loadAssignments = async () => {
    try {
      setLoading(true);
      const data = await getCourseAssignments(courseId);
      setAssignments(data);
    } catch (err) {
      setError(err.message || "Failed to load assignments");
    } finally {
      setLoading(false);
    }
  };

  const toggleAssignment = (assignmentId) => {
    setExpandedAssignments((prev) => ({
      ...prev,
      [assignmentId]: !prev[assignmentId],
    }));
  };

  const handleInputChange = (assignmentId, value) => {
    setSubmissionData((prev) => ({
      ...prev,
      [assignmentId]: value,
    }));
  };

  const handleSubmit = async (assignmentId) => {
    const content = submissionData[assignmentId];

    if (!content?.trim()) {
      alert("Please enter your submission");
      return;
    }

    try {
      setSubmitting(assignmentId);
      await submitAssignment(assignmentId, content);

      // Update local state
      setAssignments((prev) =>
        prev.map((assign) => {
          if (assign.id === assignmentId) {
            return {
              ...assign,
              submissions: [
                ...assign.submissions,
                { id: Date.now(), content, status: "PENDING" },
              ],
            };
          }
          return assign;
        })
      );

      setSubmissionData((prev) => ({
        ...prev,
        [assignmentId]: "",
      }));

      alert("Assignment submitted successfully!");
    } catch (err) {
      alert("Error submitting assignment: " + err.message);
    } finally {
      setSubmitting(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="text-gray-600">Loading course assignments...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Course Assignments</h2>
        <p className="mt-1 text-gray-600">
          {assignments.length} assignment{assignments.length !== 1 ? "s" : ""} total
        </p>
      </div>

      {/* Empty State */}
      {assignments.length === 0 && (
        <div className="rounded-lg border-2 border-dashed border-gray-300 p-12 text-center">
          <div className="text-5xl mb-4">✓</div>
          <h3 className="text-lg font-semibold text-gray-900">No Assignments</h3>
          <p className="mt-2 text-gray-600">
            There are no assignments for this course yet.
          </p>
        </div>
      )}

      {/* Assignments Table */}
      {assignments.length > 0 && (
        <div className="overflow-x-auto rounded-lg border bg-white">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                  Title
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                  Description
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                  Deadline
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {assignments.map((assignment) => (
                <tr key={assignment.id} className="border-b hover:bg-gray-50">
                  <td className="px-6 py-3 font-medium text-gray-900">
                    {assignment.title}
                  </td>
                  <td className="px-6 py-3 text-sm text-gray-600 max-w-xs truncate">
                    {assignment.description || "—"}
                  </td>
                  <td className="px-6 py-3 text-sm text-gray-600">
                    {assignment.dueDate
                      ? new Date(assignment.dueDate).toLocaleDateString()
                      : "No deadline"}
                  </td>
                  <td className="px-6 py-3 text-sm">
                    {assignment.submissions && assignment.submissions.length > 0 ? (
                      <span className="inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800">
                        ✓ Submitted
                      </span>
                    ) : (
                      <span className="inline-block rounded-full bg-yellow-100 px-3 py-1 text-xs font-medium text-yellow-800">
                        Pending
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-3 text-sm">
                    <button
                      onClick={() => toggleAssignment(assignment.id)}
                      className="text-blue-600 hover:text-blue-700 font-medium"
                    >
                      {expandedAssignments[assignment.id] ? "Hide" : "View"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Expanded Assignment Details */}
          {assignments.map((assignment) =>
            expandedAssignments[assignment.id] ? (
              <div key={`details-${assignment.id}`} className="border-t bg-blue-50 p-6">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-gray-900">Description</h4>
                    <p className="mt-2 text-gray-700">
                      {assignment.description || "No description provided"}
                    </p>
                  </div>

                  {/* Previous Submission */}
                  {assignment.submissions && assignment.submissions.length > 0 && (
                    <div className="rounded-lg bg-white p-4">
                      <h4 className="font-semibold text-gray-900 mb-2">
                        Your Submission
                      </h4>
                      <div className="bg-gray-50 p-3 rounded text-sm text-gray-700">
                        {assignment.submissions[0].content}
                      </div>
                      <p className="mt-2 text-xs text-gray-600">
                        Status: <span className="font-medium">{assignment.submissions[0].status}</span>
                      </p>
                      {assignment.submissions[0].feedback && (
                        <div className="mt-3 rounded-lg border border-blue-200 bg-blue-50 p-3">
                          <p className="text-xs font-medium text-blue-900">Instructor Feedback:</p>
                          <p className="mt-1 text-sm text-blue-800">
                            {assignment.submissions[0].feedback}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Submission Form */}
                  <div className="rounded-lg bg-white p-4">
                    <h4 className="font-semibold text-gray-900 mb-3">
                      {assignment.submissions && assignment.submissions.length > 0
                        ? "Update Submission"
                        : "Submit Assignment"}
                    </h4>
                    <textarea
                      value={submissionData[assignment.id] || ""}
                      onChange={(e) =>
                        handleInputChange(assignment.id, e.target.value)
                      }
                      placeholder="Enter your answer/submission here..."
                      className="w-full rounded border border-gray-300 p-3 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                      rows={6}
                    />
                    <button
                      onClick={() => handleSubmit(assignment.id)}
                      disabled={submitting === assignment.id}
                      className="mt-3 rounded-lg bg-blue-600 px-6 py-2 font-medium text-white hover:bg-blue-700 disabled:bg-gray-400"
                    >
                      {submitting === assignment.id
                        ? "Submitting..."
                        : "Submit"}
                    </button>
                  </div>
                </div>
              </div>
            ) : null
          )}
        </div>
      )}
    </div>
  );
}
