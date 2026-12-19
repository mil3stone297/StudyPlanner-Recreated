"use client";

/**
 * @owner Student 1
 * Login Page using controlled Input and Button components with field-level validation,
 * authenticating via AuthContext and routing directly to Dashboard.
 */

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../../context/AuthContext";
import Button from "../../components/Button";
import Card from "../../components/Card";
import Input from "../../components/Input";
import Badge from "../../components/Badge";
import {
  Sparkles,
  Mail,
  Lock,
  ArrowRight,
  User,
  GraduationCap,
  CheckCircle,
  Clock,
} from "lucide-react";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [studentName, setStudentName] = useState("Aarav Sharma");
  const [email, setEmail] = useState("aarav.sharma@university.edu");
  const [password, setPassword] = useState("StudyFlow2026!");
  const [dailyTargetHours, setDailyTargetHours] = useState("4");
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = () => {
    const nextErrors = {};
    if (studentName.trim().length < 2) {
      nextErrors.studentName = "Please enter your full name (2+ characters).";
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = "Please enter a valid university email address.";
    }
    if (password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }
    const targetNum = Number(dailyTargetHours);
    if (!Number.isFinite(targetNum) || targetNum < 1 || targetNum > 14) {
      nextErrors.dailyTargetHours = "Daily target must be between 1 and 14 hours.";
    }
    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    if (!validateForm()) {
      setError("Please fix the highlighted fields below.");
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      login(email.trim(), password, studentName.trim(), {
        dailyTargetHours: Number(dailyTargetHours),
      });
      setIsLoading(false);
      router.push("/dashboard");
    }, 300);
  };

  const handleQuickDemoLogin = () => {
    setStudentName("Aarav Sharma");
    setEmail("aarav.sharma@university.edu");
    setPassword("StudyFlow2026!");
    setDailyTargetHours("4");
    setFieldErrors({});
    setError("");
    login("aarav.sharma@university.edu", "StudyFlow2026!", "Aarav Sharma", {
      dailyTargetHours: 4,
    });
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center items-center p-4 sm:p-6 relative">
      {/* Subtle background glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-gradient-to-tr from-blue-300/20 to-purple-300/20 blur-3xl -z-10 rounded-full pointer-events-none" />

      {/* Header Brand */}
      <div className="text-center mb-8">
        <Link href="/" className="inline-flex items-center gap-2.5 mb-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white shadow-md shadow-blue-500/25 group-hover:scale-105 transition-transform">
            <Sparkles className="w-5 h-5" />
          </div>
          <span className="font-bold text-2xl tracking-tight text-textPrimary">
            Study<span className="text-primary">Flow</span>
          </span>
        </Link>
        <p className="text-sm text-textSecondary">
          Sign in to access your AI-scheduled study timeblocks
        </p>
      </div>

      {/* Login Card */}
      <Card className="w-full max-w-md p-7 sm:p-8 shadow-lg border-slate-200 bg-white">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold text-textPrimary">Student Login</h1>
          <Badge variant="secondary" size="sm">
            Milestone-2 Full-Stack
          </Badge>
        </div>

        {error && (
          <div className="mb-5 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-error font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Input
            label="Student Full Name"
            name="studentName"
            type="text"
            icon={User}
            placeholder="e.g. Aarav Sharma"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            error={fieldErrors.studentName}
            required
          />

          <Input
            label="University Email"
            name="email"
            type="email"
            icon={Mail}
            placeholder="student@university.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={fieldErrors.email}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Password"
              name="password"
              type="password"
              icon={Lock}
              placeholder="â¢â¢â¢â¢â¢â¢â¢â¢â¢â¢â¢â¢"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={fieldErrors.password}
              required
            />

            <Input
              label="Daily Goal (Hours)"
              name="dailyTargetHours"
              type="number"
              min="1"
              max="14"
              icon={Clock}
              value={dailyTargetHours}
              onChange={(e) => setDailyTargetHours(e.target.value)}
              error={fieldErrors.dailyTargetHours}
              required
            />
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isLoading}
              iconRight={ArrowRight}
              className="w-full text-sm shadow-md"
            >
              {isLoading ? "Signing in..." : "Continue to Dashboard"}
            </Button>
          </div>
        </form>

        {/* Quick Demo Pre-fill Shortcut */}
        <div className="mt-6 pt-5 border-t border-slate-100">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2.5">
            <span>Faculty / Evaluator Testing:</span>
            <span className="text-emerald-700 font-medium flex items-center gap-1">
              <CheckCircle className="w-3.5 h-3.5" /> 1-Click Access
            </span>
          </div>

          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={handleQuickDemoLogin}
            icon={GraduationCap}
            className="w-full text-xs font-semibold hover:border-blue-400 hover:text-primary"
          >
            Quick Launch as Mock Student
          </Button>
        </div>
      </Card>

      <p className="mt-8 text-center text-xs text-slate-500">
        StudyFlow â¢ AI University Workload Optimizer & Scheduler
      </p>
    </div>
  );
}
