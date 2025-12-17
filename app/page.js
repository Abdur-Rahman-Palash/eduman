import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ImageCarousel, CourseSlider, FeedbackCarousel } from "@/components/home/Carousels";
import {
  HeroSection,
  StatsSection,
  WhyEduManageSection,
  PartnersSection,
  BecomeInstructorSection,
  LearningBenefitsSection,
  CTASection,
} from "@/components/home/Sections";
import {
  getPopularCourses,
  getInstructorFeedback,
  getPlatformStats,
} from "@/app/actions/home";

export const metadata = {
  title: "EduManage - Online Learning Platform",
  description: "Learn from industry experts. Create and sell online courses. Build your skills with EduManage.",
  keywords: "online learning, courses, education, skill development, e-learning",
  openGraph: {
    title: "EduManage - Transform Your Learning Journey",
    description: "Access world-class courses and become an instructor",
    url: "https://eduman.app",
    type: "website",
  },
};

export default async function HomePage() {
  const session = await getServerSession(authOptions);

  // Redirect authenticated users to dashboard
  if (session) {
    redirect("/dashboard");
  }

  // Determine if DATABASE_URL looks like a real connection; if not, use sample data
  const dbUrl = process.env.DATABASE_URL || "";
  const isPlaceholderDB = /user:password|xxx|your-|localhost|example/i.test(dbUrl);

  let popularCourses = [];
  let instructorFeedback = [];
  let platformStats = { totalUsers: 0, totalCourses: 0, totalEnrollments: 0, activeInstructors: 0 };

  if (!isPlaceholderDB) {
    [popularCourses, instructorFeedback, platformStats] = await Promise.all([
      getPopularCourses(6),
      getInstructorFeedback(5),
      getPlatformStats(),
    ]);
  } else {
    // fallback sample data for local development without DB
    popularCourses = [
      {
        id: "sample-js-1",
        title: "Intro to JavaScript",
        description: "Learn JavaScript fundamentals and build interactive web apps.",
        image: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=1200&h=500&fit=crop",
        price: 0,
        instructor: { name: "Jane Doe" },
        enrollmentCount: 1245,
      },
      {
        id: "sample-react-1",
        title: "React for Beginners",
        description: "Get started with React and build dynamic UIs.",
        image: "https://images.unsplash.com/photo-1516321318423-f06f70504c8a?w=1200&h=500&fit=crop",
        price: 29,
        instructor: { name: "John Smith" },
        enrollmentCount: 980,
      },
    ];

    instructorFeedback = [
      {
        id: "f1",
        rating: 5,
        comment: "Fantastic course — well structured and practical.",
        createdAt: new Date().toISOString(),
        user: { name: "Aisha Khan", image: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=200&h=200&fit=crop" },
        course: { title: "Intro to JavaScript" },
      },
    ];

    platformStats = {
      totalUsers: 5023,
      totalCourses: 84,
      totalEnrollments: 12450,
      activeInstructors: 112,
    };
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold text-indigo-600">
            EduManage
          </Link>
          <div className="flex gap-4">
            <Link
              href="/auth/signin"
              className="px-6 py-2 text-indigo-600 font-medium hover:text-indigo-800 transition"
            >
              Sign In
            </Link>
            <Link
              href="/auth/signup"
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Banner with Image Carousel */}
      <section className="relative py-12 bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="max-w-6xl mx-auto px-6 mb-12">
          <HeroSection />
        </div>
      </section>

      {/* Partners Section */}
      <PartnersSection />

      {/* Image Carousel Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            Explore Our Platform
          </h2>
          <ImageCarousel />
        </div>
      </section>

      {/* Why EduManage Section */}
      <WhyEduManageSection />

      {/* Learning Benefits Section */}
      <LearningBenefitsSection />

      {/* Popular Courses Section */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-2">
              Popular Courses
            </h2>
            <p className="text-xl text-gray-600">
              Learn from our most enrolled courses
            </p>
          </div>

          {popularCourses.length > 0 ? (
            <CourseSlider courses={popularCourses} />
          ) : (
            <div className="bg-gray-100 p-12 rounded-lg text-center">
              <p className="text-gray-600 mb-4">No courses available yet</p>
              <Link href="/auth/signup" className="text-indigo-600 font-semibold hover:underline">
                Be the first instructor
              </Link>
            </div>
          )}

          <div className="text-center mt-12">
            <Link
              href="/courses"
              className="inline-block px-8 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition"
            >
              View All Courses
            </Link>
          </div>
        </div>
      </section>

      {/* Instructor Feedback / Testimonials */}
      {instructorFeedback.length > 0 && (
        <section className="py-20 bg-gray-50">
          <div className="max-w-4xl mx-auto px-6">
            <h2 className="text-4xl font-bold text-gray-900 mb-2 text-center">
              What Students Are Saying
            </h2>
            <p className="text-xl text-gray-600 text-center mb-12">
              Real reviews from our learning community
            </p>
            <FeedbackCarousel feedbacks={instructorFeedback} />
          </div>
        </section>
      )}

      {/* Platform Statistics */}
      <StatsSection stats={platformStats} />

      {/* Become an Instructor Section */}
      <BecomeInstructorSection />

      {/* Final CTA */}
      <CTASection />

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-16">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid md:grid-cols-5 gap-8 mb-12">
            <div>
              <div className="text-white font-bold text-lg mb-4">EduManage</div>
              <p className="text-sm">
                The global platform for learning and teaching
              </p>
            </div>
            <div>
              <div className="text-white font-bold mb-4">Product</div>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/courses" className="hover:text-white transition">
                    Courses
                  </Link>
                </li>
                <li>
                  <Link href="/pricing" className="hover:text-white transition">
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link href="/instructors" className="hover:text-white transition">
                    For Instructors
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <div className="text-white font-bold mb-4">Company</div>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/about" className="hover:text-white transition">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="hover:text-white transition">
                    Blog
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-white transition">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <div className="text-white font-bold mb-4">Community</div>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/community" className="hover:text-white transition">
                    Forums
                  </Link>
                </li>
                <li>
                  <Link href="/events" className="hover:text-white transition">
                    Events
                  </Link>
                </li>
                <li>
                  <Link href="/careers" className="hover:text-white transition">
                    Careers
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <div className="text-white font-bold mb-4">Legal</div>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/privacy" className="hover:text-white transition">
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-white transition">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link href="/cookies" className="hover:text-white transition">
                    Cookie Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <p className="text-sm">
                &copy; 2025 EduManage. All rights reserved.
              </p>
              <div className="flex gap-6 mt-4 md:mt-0">
                <a href="#" className="hover:text-white transition">
                  Twitter
                </a>
                <a href="#" className="hover:text-white transition">
                  LinkedIn
                </a>
                <a href="#" className="hover:text-white transition">
                  Facebook
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
