"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";

/**
 * ImageCarousel - Reusable carousel component
 */
export function ImageCarousel({ images = [], autoplay = true, interval = 5000 }) {
  const [current, setCurrent] = useState(0);

  const defaultImages = [
    {
      src: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=1200&h=500&fit=crop",
      alt: "Online Learning",
    },
    {
      src: "https://images.unsplash.com/photo-1516321318423-f06f70504c8a?w=1200&h=500&fit=crop",
      alt: "Education Technology",
    },
    {
      src: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=1200&h=500&fit=crop",
      alt: "Student Success",
    },
    {
      src: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&h=500&fit=crop",
      alt: "Global Learning",
    },
  ];

  const displayImages = images.length > 0 ? images : defaultImages;

  useEffect(() => {
    if (!autoplay) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % displayImages.length);
    }, interval);
    return () => clearInterval(timer);
  }, [autoplay, displayImages.length, interval]);

  const next = () => setCurrent((prev) => (prev + 1) % displayImages.length);
  const prev = () => setCurrent((prev) => (prev - 1 + displayImages.length) % displayImages.length);

  return (
    <div className="relative w-full h-96 bg-gray-200 rounded-xl overflow-hidden group">
      {displayImages.map((image, idx) => (
        <div
          key={idx}
          className={`absolute w-full h-full transition-opacity duration-500 ${
            idx === current ? "opacity-100" : "opacity-0"
          }`}
        >
          <Image
            src={image.src}
            alt={image.alt}
            fill
            className="object-cover"
            priority={idx === 0}
          />
        </div>
      ))}

      {/* Navigation Buttons */}
      <button
        onClick={prev}
        className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/75 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition z-10"
        aria-label="Previous slide"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      <button
        onClick={next}
        className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/75 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition z-10"
        aria-label="Next slide"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* Dots */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        {displayImages.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrent(idx)}
            className={`w-3 h-3 rounded-full transition ${
              idx === current ? "bg-white" : "bg-white/50 hover:bg-white/75"
            }`}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * CourseSlider - Horizontal scrollable course cards
 */
export function CourseSlider({ courses = [] }) {
  const [scrollPosition, setScrollPosition] = useState(0);
  const containerRef = useRef(null);

  const scroll = (direction) => {
    if (!containerRef.current) return;
    const scrollAmount = 320; // card width + gap
    const newPosition = scrollPosition + (direction === "left" ? -scrollAmount : scrollAmount);
    containerRef.current.scrollTo({
      left: newPosition,
      behavior: "smooth",
    });
    setScrollPosition(newPosition);
  };

  return (
    <div className="relative">
      <div
        ref={containerRef}
        className="flex gap-6 overflow-x-auto scrollbar-hide pb-4"
      >
        {courses.map((course) => (
          <div
            key={course.id}
            className="flex-shrink-0 w-80 bg-white rounded-lg shadow-md hover:shadow-lg transition overflow-hidden"
          >
            <div className="relative h-48 bg-gray-200">
              {course.thumbnail && (
                <Image
                  src={course.thumbnail}
                  alt={course.title}
                  fill
                  className="object-cover"
                />
              )}
            </div>
            <div className="p-4">
              <h3 className="font-bold text-lg text-gray-900 line-clamp-2 mb-2">
                {course.title}
              </h3>
              <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                {course.description}
              </p>
              <div className="flex justify-between items-center mb-4">
                <span className="text-sm text-gray-500">
                  {course.instructor?.name || "Unknown"}
                </span>
                <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded">
                  {course.enrollmentCount || 0} students
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-bold text-lg text-indigo-600">
                  ${course.price || "FREE"}
                </span>
                <a
                  href={`/courses/${course.id}`}
                  className="px-4 py-2 bg-indigo-600 text-white text-sm rounded hover:bg-indigo-700"
                >
                  View
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Scroll Buttons */}
      {courses.length > 3 && (
        <>
          <button
            onClick={() => scroll("left")}
            className="absolute left-0 top-1/3 -translate-y-1/2 -translate-x-12 bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-full shadow-lg z-10"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            onClick={() => scroll("right")}
            className="absolute right-0 top-1/3 -translate-y-1/2 translate-x-12 bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-full shadow-lg z-10"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </>
      )}
    </div>
  );
}

/**
 * FeedbackCarousel - Testimonials carousel
 */
export function FeedbackCarousel({ feedbacks = [] }) {
  const [current, setCurrent] = useState(0);

  const next = () => setCurrent((prev) => (prev + 1) % feedbacks.length);
  const prev = () => setCurrent((prev) => (prev - 1 + feedbacks.length) % feedbacks.length);

  if (feedbacks.length === 0) {
    return (
      <div className="bg-white p-12 rounded-lg text-center text-gray-500">
        No testimonials available yet
      </div>
    );
  }

  const current_feedback = feedbacks[current];

  return (
    <div className="bg-white p-8 md:p-12 rounded-lg shadow-md">
      <div className="flex items-start gap-4 mb-6">
        {current_feedback.user?.image && (
          <div className="relative w-16 h-16 flex-shrink-0">
            <Image
              src={current_feedback.user.image}
              alt={current_feedback.user.name}
              fill
              className="object-cover rounded-full"
            />
          </div>
        )}
        <div>
          <h3 className="font-bold text-lg text-gray-900">
            {current_feedback.user?.name || "Anonymous"}
          </h3>
          <p className="text-sm text-gray-600">
            Completed: {current_feedback.course?.title}
          </p>
          <div className="flex gap-1 mt-2">
            {[...Array(5)].map((_, i) => (
              <span
                key={i}
                className={
                  i < current_feedback.rating
                    ? "text-yellow-400 text-lg"
                    : "text-gray-300 text-lg"
                }
              >
                ★
              </span>
            ))}
          </div>
        </div>
      </div>

      <p className="text-gray-700 text-lg mb-8 leading-relaxed italic">
        "{current_feedback.comment}"
      </p>

      {/* Navigation */}
      <div className="flex justify-between items-center">
        <button
          onClick={prev}
          className="p-2 hover:bg-gray-100 rounded-full transition"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <div className="flex gap-2">
          {feedbacks.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrent(idx)}
              className={`w-2 h-2 rounded-full transition ${
                idx === current ? "bg-indigo-600 w-6" : "bg-gray-300"
              }`}
            />
          ))}
        </div>

        <button
          onClick={next}
          className="p-2 hover:bg-gray-100 rounded-full transition"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div className="text-center text-sm text-gray-500 mt-4">
        {current + 1} / {feedbacks.length}
      </div>
    </div>
  );
}
