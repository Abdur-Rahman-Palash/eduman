"use client";

import { useState, useEffect } from "react";
import { getPendingApplications, approveApplication, rejectApplication } from "@/app/actions/admin-instructor";
import Image from "next/image";

export default function TeacherRequestsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(null);
  const [error, setError] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejectingId, setRejectingId] = useState(null);

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = async () => {
    try {
      setLoading(true);
      const data = await getPendingApplications();
      setApplications(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (applicationId) => {
    if (!window.confirm("Approve this application?")) {
      return;
    }

    try {
      setProcessing(applicationId);
      await approveApplication(applicationId);
      setApplications((prev) => prev.filter((app) => app.id !== applicationId));
      alert("Application approved! User is now an instructor.");
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (applicationId) => {
    if (!rejectionReason.trim()) {
      alert("Please provide a rejection reason");
      return;
    }

    if (!window.confirm("Reject this application?")) {
      return;
    }

    try {
      setProcessing(applicationId);
      await rejectApplication(applicationId, rejectionReason);
      setApplications((prev) => prev.filter((app) => app.id !== applicationId));
      setRejectingId(null);
      setRejectionReason("");
      alert("Application rejected.");
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      setProcessing(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="text-gray-600">Loading applications...</div>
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
        <h2 className="text-3xl font-bold text-gray-900">Teacher Requests</h2>
        <p className="mt-1 text-gray-600">
          {applications.length} application{applications.length !== 1 ? "s" : ""} pending review
        </p>
      </div>

      {/* Empty State */}
      {applications.length === 0 && (
        <div className="rounded-lg border-2 border-dashed border-gray-300 p-12 text-center">
          <div className="text-5xl mb-4">✓</div>
          <h3 className="text-lg font-semibold text-gray-900">All Caught Up!</h3>
          <p className="mt-2 text-gray-600">No pending instructor applications.</p>
        </div>
      )}

      {/* Applications Table */}
      {applications.length > 0 && (
        <div className="overflow-x-auto rounded-lg border bg-white">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Applicant</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Email</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Title</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Category</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Experience</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Applied</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => (
                <tr key={app.id} className="border-b hover:bg-gray-50">
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-3">
                      {app.user.image && (
                        <Image
                          src={app.user.image}
                          alt={app.user.name}
                          width={32}
                          height={32}
                          className="h-8 w-8 rounded-full"
                        />
                      )}
                      <span className="font-medium text-gray-900">{app.user.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-3 text-sm text-gray-600">{app.user.email}</td>
                  <td className="px-6 py-3 text-sm text-gray-900">{app.title}</td>
                  <td className="px-6 py-3 text-sm text-gray-900">{app.category}</td>
                  <td className="px-6 py-3 text-sm">
                    <span className="inline-block rounded-full bg-blue-100 px-2 py-1 text-xs text-blue-800">
                      {app.experienceLevel}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-sm text-gray-600">
                    {new Date(app.appliedAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApprove(app.id)}
                        disabled={processing === app.id}
                        className="rounded bg-green-600 px-3 py-1 text-sm text-white hover:bg-green-700 disabled:bg-gray-400"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => setRejectingId(app.id)}
                        disabled={processing === app.id}
                        className="rounded bg-red-600 px-3 py-1 text-sm text-white hover:bg-red-700 disabled:bg-gray-400"
                      >
                        Reject
                      </button>
                    </div>

                    {/* Rejection Reason Modal */}
                    {rejectingId === app.id && (
                      <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
                        <div className="w-96 rounded-lg bg-white p-6 shadow-lg">
                          <h3 className="text-lg font-semibold text-gray-900 mb-4">Reject Application</h3>
                          <textarea
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            placeholder="Reason for rejection..."
                            className="w-full rounded border border-gray-300 p-3 text-sm"
                            rows={4}
                          />
                          <div className="mt-4 flex gap-2">
                            <button
                              onClick={() => handleReject(app.id)}
                              disabled={processing === app.id || !rejectionReason.trim()}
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
    </div>
  );
}
