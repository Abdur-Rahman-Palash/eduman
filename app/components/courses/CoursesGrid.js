"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";

export default function CoursesGrid({ courses }) {
  const { data: session } = useSession();

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {courses.map((course, index) => (
        <motion.div
          key={course.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.05 }}
          whileHover={{ y: -5 }}
          className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition"
        >
          {course.image && (
            <motion.img
              src={course.image}
              alt={course.title}
              className="w-full h-40 object-cover"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.3 }}
            />
          )}
          <div className="p-6">
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-bold text-lg text-gray-900 flex-1">{course.title}</h3>
              {course.isFeatured && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded"
                >
                  Featured
                </motion.span>
              )}
            </div>

            <p className="text-gray-600 text-sm mb-1">By {course.instructor.name}</p>
            <p className="text-gray-500 text-sm mb-4">{course.category}</p>

            {/* Rating */}
            {course.rating > 0 && (
              <div className="flex items-center gap-1 mb-3">
                <span className="text-yellow-400">★</span>
                <span className="font-semibold text-gray-900">{course.rating.toFixed(1)}</span>
                <span className="text-gray-500 text-sm">({course.ratingCount})</span>
              </div>
            )}

            <div className="flex justify-between items-center mb-4">
              <span className="font-bold text-lg text-indigo-600">
                {course.price === 0 ? "Free" : `$${(course.price / 100).toFixed(2)}`}
              </span>
              <span className="text-xs text-gray-500">{course._count?.enrollments || 0} students</span>
            </div>

            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Link href={`/courses/${course.id}`} className="w-full block text-center px-4 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition">
                View Course
              </Link>
            </motion.div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
