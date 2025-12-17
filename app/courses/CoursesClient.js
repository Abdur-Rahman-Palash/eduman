"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { getCourses } from "@/app/actions/courses";
import CoursesGrid from "@/app/components/courses/CoursesGrid";
import { motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";

export default function CoursesClient({ initialFilters = {} }) {
  const loadMoreRef = useRef(null);
  const searchParams = useSearchParams();
  const search = searchParams?.get("search") || null;
  
  const filters = { ...initialFilters, ...(search && { search }) };

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    error,
  } = useInfiniteQuery({
    queryKey: ["courses", filters],
    queryFn: async ({ pageParam = 0 }) => {
      const result = await getCourses({
        ...filters,
        limit: 12,
        offset: pageParam * 12,
        published: true,
      });
      return result;
    },
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.success || lastPage.courses.length < 12) {
        return undefined;
      }
      return allPages.length;
    },
    initialPageParam: 0,
  });

  const courses = data?.pages.flatMap((page) => page.courses || []) || [];
  const total = data?.pages[0]?.total || 0;

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 }
    );

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }

    return () => {
      if (loadMoreRef.current) {
        observer.unobserve(loadMoreRef.current);
      }
    };
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg"
      >
        Failed to load courses. Please try again.
      </motion.div>
    );
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <CoursesGrid courses={courses} />
      </motion.div>

      {hasNextPage && (
        <div ref={loadMoreRef} className="flex justify-center py-8">
          {isFetchingNextPage && (
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          )}
        </div>
      )}

      {!hasNextPage && courses.length > 0 && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center text-gray-500 py-8"
        >
          No more courses to load
        </motion.p>
      )}

      {courses.length === 0 && !isLoading && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-blue-50 border-2 border-blue-200 rounded-lg p-12 text-center"
        >
          <p className="text-gray-600 text-lg">No courses found</p>
        </motion.div>
      )}
    </>
  );
}

