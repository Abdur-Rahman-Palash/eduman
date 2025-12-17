export default function ClassProgressCards({ stats }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {/* Total Enrollments */}
      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Total Enrollments</p>
            <p className="mt-2 text-3xl font-bold text-blue-600">
              {stats.totalEnrollments}
            </p>
          </div>
          <div className="text-4xl">👥</div>
        </div>
      </div>

      {/* Total Assignments */}
      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Total Assignments</p>
            <p className="mt-2 text-3xl font-bold text-green-600">
              {stats.totalAssignments}
            </p>
          </div>
          <div className="text-4xl">📝</div>
        </div>
      </div>

      {/* Total Submissions */}
      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Total Submissions</p>
            <p className="mt-2 text-3xl font-bold text-purple-600">
              {stats.totalSubmissions}
            </p>
          </div>
          <div className="text-4xl">📤</div>
        </div>
      </div>

      {/* Average Rating */}
      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Average Rating</p>
            <p className="mt-2 text-3xl font-bold text-yellow-600">
              {stats.averageRating > 0 ? stats.averageRating.toFixed(1) : "—"}
            </p>
          </div>
          <div className="text-4xl">⭐</div>
        </div>
      </div>
    </div>
  );
}
