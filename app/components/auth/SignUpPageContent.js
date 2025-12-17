"use client";

import Link from "next/link";
import SignUpForm from "@/app/components/auth/SignUpForm";
import SocialSignInButtons from "@/app/components/auth/SocialSignInButtons";
import { motion } from "framer-motion";

export default function SignUpPageContent() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md"
      >
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-bold text-indigo-600 mb-2">EduManage</h1>
          <h2 className="text-2xl font-bold text-gray-900">Create Account</h2>
        </motion.div>

        <SignUpForm />

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-6 text-center"
        >
          <p className="text-gray-600">
            Already have an account?{" "}
            <Link href="/auth/signin" className="text-indigo-600 font-semibold hover:text-indigo-800">
              Sign In
            </Link>
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-6 relative"
        >
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">Or sign up with</span>
          </div>
        </motion.div>

        <SocialSignInButtons />
      </motion.div>
    </div>
  );
}

