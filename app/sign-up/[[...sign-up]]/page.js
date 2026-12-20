"use client";

import React from "react";
import Link from "next/link";
import { SignUp } from "@clerk/nextjs";
import { Sparkles } from "lucide-react";

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col justify-center items-center p-4 sm:p-6 relative">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-gradient-to-tr from-blue-300/20 to-purple-300/20 blur-3xl -z-10 rounded-full pointer-events-none" />

      <div className="text-center mb-6">
        <Link href="/" className="inline-flex items-center gap-2.5 mb-2 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white shadow-md shadow-blue-500/25 group-hover:scale-105 transition-transform">
            <Sparkles className="w-5 h-5" />
          </div>
          <span className="font-bold text-2xl tracking-tight text-textPrimary">
            Study<span className="text-primary">Flow</span>
          </span>
        </Link>
        <p className="text-sm text-textSecondary">
          Create your free account for private tasks, exams &amp; AI scheduling
        </p>
      </div>

      <SignUp
        path="/sign-up"
        routing="path"
        signInUrl="/login"
        fallbackRedirectUrl="/dashboard"
      />

      <p className="mt-6 text-center text-xs text-slate-500">
        StudyFlow • AI University Workload Optimizer &amp; Scheduler
      </p>
    </div>
  );
}
