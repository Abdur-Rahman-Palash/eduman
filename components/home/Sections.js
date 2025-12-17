/**
 * Home page sections components
 */

export function HeroSection() {
  return (
    <section className="relative py-20 md:py-32 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute w-96 h-96 bg-white/10 rounded-full -top-48 -right-48"></div>
        <div className="absolute w-96 h-96 bg-white/10 rounded-full -bottom-48 -left-48"></div>
      </div>

      <div className="max-w-6xl mx-auto px-6 relative z-10">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
            Learn, Teach & Grow Your Skills
          </h1>
          <p className="text-xl md:text-2xl text-white/90 mb-8">
            Join a global community of learners and instructors. Access world-class courses and build your future on EduManage.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/auth/signup"
              className="px-8 py-4 bg-white text-indigo-600 rounded-lg font-bold hover:bg-gray-100 transition shadow-lg hover:shadow-xl"
            >
              Get Started Free
            </a>
            <a
              href="/courses"
              className="px-8 py-4 bg-white/20 border-2 border-white text-white rounded-lg font-bold hover:bg-white/30 transition"
            >
              Explore Courses
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function StatsSection({ stats }) {
  return (
    <section className="py-16 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid md:grid-cols-2 gap-12">
          {/* Stats Cards */}
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-8 rounded-lg border border-blue-200">
              <div className="text-4xl font-bold text-blue-600 mb-2">
                {stats?.totalUsers?.toLocaleString() || "0"}
              </div>
              <p className="text-gray-700 font-semibold">Active Learners</p>
              <p className="text-sm text-gray-600 mt-2">Worldwide learners</p>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-8 rounded-lg border border-purple-200">
              <div className="text-4xl font-bold text-purple-600 mb-2">
                {stats?.totalCourses?.toLocaleString() || "0"}
              </div>
              <p className="text-gray-700 font-semibold">Courses</p>
              <p className="text-sm text-gray-600 mt-2">Expert-created</p>
            </div>

            <div className="bg-gradient-to-br from-pink-50 to-pink-100 p-8 rounded-lg border border-pink-200">
              <div className="text-4xl font-bold text-pink-600 mb-2">
                {stats?.totalEnrollments?.toLocaleString() || "0"}
              </div>
              <p className="text-gray-700 font-semibold">Enrollments</p>
              <p className="text-sm text-gray-600 mt-2">Active students</p>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 p-8 rounded-lg border border-green-200">
              <div className="text-4xl font-bold text-green-600 mb-2">
                {stats?.activeInstructors?.toLocaleString() || "0"}
              </div>
              <p className="text-gray-700 font-semibold">Instructors</p>
              <p className="text-sm text-gray-600 mt-2">Teaching now</p>
            </div>
          </div>

          {/* Illustration */}
          <div className="flex items-center justify-center">
            <div className="relative w-full h-96">
              <svg
                className="w-full h-full"
                viewBox="0 0 400 400"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Decorative illustration */}
                <circle cx="200" cy="200" r="180" fill="#f3f4f6" />
                <path
                  d="M 200 100 Q 250 150 200 200 Q 150 150 200 100"
                  fill="#4f46e5"
                  opacity="0.2"
                />
                <circle cx="200" cy="200" r="100" fill="#4f46e5" opacity="0.1" />
                <text
                  x="200"
                  y="210"
                  textAnchor="middle"
                  fontSize="24"
                  fill="#4f46e5"
                  fontWeight="bold"
                >
                  EduManage
                </text>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function WhyEduManageSection() {
  const reasons = [
    {
      icon: "🎯",
      title: "Quality Education",
      description: "Curated courses from industry experts with real-world experience",
    },
    {
      icon: "🌍",
      title: "Global Community",
      description: "Learn from anywhere, anytime. Connect with learners worldwide",
    },
    {
      icon: "💰",
      title: "Affordable Learning",
      description: "Pay only for what you learn. No hidden fees or long contracts",
    },
    {
      icon: "🏆",
      title: "Recognized Certificates",
      description: "Earn certificates that employers recognize and value",
    },
    {
      icon: "🚀",
      title: "Career Advancement",
      description: "Upskill and reskill to advance your professional career",
    },
    {
      icon: "👥",
      title: "Supportive Community",
      description: "Get help from instructors and peers in discussion forums",
    },
  ];

  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Why Choose EduManage?
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            We're committed to making quality education accessible to everyone
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {reasons.map((reason, idx) => (
            <div
              key={idx}
              className="bg-white p-8 rounded-lg shadow-md hover:shadow-lg hover:-translate-y-1 transition duration-300"
            >
              <div className="text-5xl mb-4">{reason.icon}</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                {reason.title}
              </h3>
              <p className="text-gray-600">{reason.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PartnersSection() {
  const partners = [
    { name: "Tech Leaders", logo: "🏢" },
    { name: "Industry Experts", logo: "⚙️" },
    { name: "Universities", logo: "🎓" },
    { name: "Companies", logo: "📊" },
    { name: "Nonprofits", logo: "❤️" },
    { name: "Global Orgs", logo: "🌐" },
  ];

  return (
    <section className="py-16 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
          Trusted by Global Partners
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {partners.map((partner, idx) => (
            <div
              key={idx}
              className="flex flex-col items-center justify-center p-6 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
            >
              <div className="text-4xl mb-2">{partner.logo}</div>
              <p className="text-sm text-gray-600 text-center font-medium">
                {partner.name}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function BecomeInstructorSection() {
  return (
    <section className="py-20 bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-4xl font-bold mb-6">
              Become an Instructor Today
            </h2>
            <p className="text-lg text-white/90 mb-6">
              Share your expertise with thousands of students worldwide. Create courses, build a student base, and earn sustainable income.
            </p>

            <ul className="space-y-4 mb-8">
              <li className="flex items-center gap-3">
                <span className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center text-sm">
                  ✓
                </span>
                <span>Easy course creation tools</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center text-sm">
                  ✓
                </span>
                <span>Marketing support and promotion</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center text-sm">
                  ✓
                </span>
                <span>Competitive revenue share</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center text-sm">
                  ✓
                </span>
                <span>24/7 instructor support</span>
              </li>
            </ul>

            <a
              href="/instructor-application"
              className="inline-block px-8 py-4 bg-white text-indigo-600 font-bold rounded-lg hover:bg-gray-100 transition"
            >
              Apply as Instructor
            </a>
          </div>

          <div className="relative h-96 bg-white/10 rounded-lg overflow-hidden">
            <svg
              className="w-full h-full"
              viewBox="0 0 400 400"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="200" cy="200" r="180" fill="white" opacity="0.1" />
              <path
                d="M 150 150 L 250 150 L 250 250 L 150 250 Z"
                fill="white"
                opacity="0.2"
              />
              <circle cx="200" cy="180" r="30" fill="white" opacity="0.3" />
              <rect x="170" y="240" width="60" height="40" fill="white" opacity="0.2" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}

export function LearningBenefitsSection() {
  const benefits = [
    {
      title: "Learn at Your Pace",
      description: "No time limits. Study whenever and wherever suits you best",
      icon: "⏰",
    },
    {
      title: "Lifetime Access",
      description: "Permanent access to course materials and future updates",
      icon: "🔓",
    },
    {
      title: "Expert Instruction",
      description: "Learn from industry professionals with years of experience",
      icon: "👨‍🏫",
    },
    {
      title: "Hands-On Projects",
      description: "Apply your knowledge with real-world practical assignments",
      icon: "🛠️",
    },
  ];

  return (
    <section className="py-20 bg-gradient-to-br from-blue-50 to-indigo-50">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Benefits of Learning with EduManage
          </h2>
          <p className="text-xl text-gray-600">
            Designed for your success
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {benefits.map((benefit, idx) => (
            <div
              key={idx}
              className="bg-white p-8 rounded-lg shadow-md border-l-4 border-indigo-600"
            >
              <div className="text-4xl mb-4">{benefit.icon}</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                {benefit.title}
              </h3>
              <p className="text-gray-600 text-lg">{benefit.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CTASection() {
  return (
    <section className="py-20 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white">
      <div className="max-w-4xl mx-auto text-center px-6">
        <h2 className="text-4xl md:text-5xl font-bold mb-6">
          Ready to Transform Your Learning Journey?
        </h2>
        <p className="text-xl text-white/90 mb-8">
          Join thousands of successful learners and achieve your goals on EduManage
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href="/auth/signup"
            className="px-8 py-4 bg-white text-indigo-600 font-bold rounded-lg hover:bg-gray-100 transition"
          >
            Start Learning Free
          </a>
          <a
            href="/contact"
            className="px-8 py-4 bg-white/20 border-2 border-white text-white font-bold rounded-lg hover:bg-white/30 transition"
          >
            Contact Support
          </a>
        </div>
      </div>
    </section>
  );
}
