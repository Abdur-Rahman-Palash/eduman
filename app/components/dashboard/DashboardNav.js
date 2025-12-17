"use client";

import { useState } from "react";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

export default function DashboardNav({ session }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/" });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/courses?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        <Link href="/dashboard" className="text-2xl font-bold text-indigo-600">
          EduManage
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8 flex-1 max-w-4xl mx-8">
          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex-1 max-w-md">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search courses..."
                className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              />
              <svg
                className="absolute left-3 top-2.5 h-5 w-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
          </form>

          <div className="flex gap-6">
            {session.user.role === "STUDENT" && (
              <>
                <Link href="/courses" className="text-gray-700 hover:text-indigo-600 font-medium">
                  Browse Courses
                </Link>
                <Link href="/dashboard" className="text-gray-700 hover:text-indigo-600 font-medium">
                  My Learning
                </Link>
              </>
            )}

            {session.user.role === "INSTRUCTOR" && (
              <>
                <Link href="/instructor/courses" className="text-gray-700 hover:text-indigo-600 font-medium">
                  My Courses
                </Link>
                <Link href="/instructor/analytics" className="text-gray-700 hover:text-indigo-600 font-medium">
                  Analytics
                </Link>
              </>
            )}

            {["SUPER_ADMIN", "ADMIN"].includes(session.user.role) && (
              <>
                <Link href="/admin/users" className="text-gray-700 hover:text-indigo-600 font-medium">
                  Admin Panel
                </Link>
                <Link href="/admin/analytics" className="text-gray-700 hover:text-indigo-600 font-medium">
                  Platform Analytics
                </Link>
              </>
            )}
          </div>

          {/* User Menu */}
          <div className="flex items-center gap-4 pl-6 border-l border-gray-200">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-900">{session.user.name}</p>
              <p className="text-xs text-gray-500 capitalize">{session.user.role.toLowerCase()}</p>
            </div>
            <img
              src={session.user.image || "https://via.placeholder.com/40"}
              alt={session.user.name}
              className="w-10 h-10 rounded-full"
            />
            <div className="relative">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="text-gray-600 hover:text-gray-900"
              >
                ⋮
              </button>
              {isMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg">
                  <Link href="/profile" className="block px-4 py-2 text-gray-700 hover:bg-gray-50">
                    Profile
                  </Link>
                  <Link href="/settings" className="block px-4 py-2 text-gray-700 hover:bg-gray-50">
                    Settings
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="md:hidden text-gray-600 hover:text-gray-900 text-2xl"
        >
          ☰
        </button>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200 px-6 py-4 space-y-4">
          {/* Mobile Search */}
          <form onSubmit={handleSearch} className="mb-4">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search courses..."
                className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              />
              <svg
                className="absolute left-3 top-2.5 h-5 w-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
          </form>

          {session.user.role === "STUDENT" && (
            <>
              <Link href="/courses" className="block text-gray-700 hover:text-indigo-600 font-medium">
                Browse Courses
              </Link>
              <Link href="/dashboard" className="block text-gray-700 hover:text-indigo-600 font-medium">
                My Learning
              </Link>
            </>
          )}

          {session.user.role === "INSTRUCTOR" && (
            <>
              <Link href="/instructor/courses" className="block text-gray-700 hover:text-indigo-600 font-medium">
                My Courses
              </Link>
              <Link href="/instructor/analytics" className="block text-gray-700 hover:text-indigo-600 font-medium">
                Analytics
              </Link>
            </>
          )}

          <Link href="/profile" className="block text-gray-700 hover:text-indigo-600 font-medium">
            Profile
          </Link>
          <button
            onClick={handleLogout}
            className="w-full text-left text-red-600 hover:text-red-700 font-medium"
          >
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}
