"use client";

import { useState, useEffect } from "react";
import {
  getPendingApplications,
  approveApplication,
  rejectApplication,
} from "@/app/actions/admin-instructor";
import Image from "next/image";

export default function InstructorApplicationsList() {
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
    if (!window.confirm("Are you sure you want to approve this application?")) {
      return;
    }

    try {
      setProcessing(applicationId);
      await approveApplication(applicationId);
      setApplications((prev) => prev.filter((app) => app.id !== applicationId));
      alert("Application approved successfully!");
    } catch (err) {
      alert("Error approving application: " + err.message);
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (applicationId) => {
    if (!rejectionReason.trim()) {
      alert("Please provide a rejection reason");
      return;
    }

    if (!window.confirm("Are you sure you want to reject this application?")) {
      return;
    }

    try {
      setProcessing(applicationId);
      await rejectApplication(applicationId, rejectionReason);
      setApplications((prev) => prev.filter((app) => app.id !== applicationId));
      setRejectingId(null);
      setRejectionReason("");
      alert("Application rejected successfully!");
    } catch (err) {
      alert("Error rejecting application: " + err.message);
    } finally {
      setProcessing(null);
    }
  };

  if (loading) {
    return <div className="flex justify-center py-12">Loading applications...</div>;
  }

  if (error) {
    return <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">{error}</div>;
  }

  if (applications.length === 0) {
    return (
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-6 text-center">
        <p className="text-blue-800">No pending applications at this time.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b bg-gray-100">
            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">User</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Email</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Title</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Category</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Experience</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Applied</th>
            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
          </tr>
        </thead>
        <tbody>
          {applications.map((app) => (
            <tr key={app.id} className="border-b hover:bg-gray-50">
              <td className="px-4 py-3">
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
              <td className="px-4 py-3 text-sm text-gray-600">{app.user.email}</td>
              <td className="px-4 py-3 text-sm text-gray-900">{app.title}</td>
              <td className="px-4 py-3 text-sm text-gray-900">{app.category}</td>
              <td className="px-4 py-3 text-sm">
                <span className="inline-block rounded-full bg-blue-100 px-2 py-1 text-xs text-blue-800">
                  {app.experienceLevel}
                </span>
              </td>
              <td className="px-4 py-3 text-sm text-gray-600">
                {new Date(app.appliedAt).toLocaleDateString()}
              </td>
              <td className="px-4 py-3">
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
                      <p className="text-sm text-gray-600 mb-4">
                        Provide a reason for rejection. This will be shown to the applicant.
                      </p>
                      <textarea
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        placeholder="E.g., Insufficient professional experience..."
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
  );
}
