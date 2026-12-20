"use client";

/**
 * @owner Student 2
 * StudyFlow Landing Page pitching Motion-style auto-scheduling for engineering students.
 */

import React from "react";
import Link from "next/link";
import Button from "../components/Button";
import Card from "../components/Card";
import Badge from "../components/Badge";
import {
  Sparkles,
  Zap,
  Calendar,
  Clock,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  BrainCircuit,
  Flame,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react";

export default function LandingPage() {
  const featureList = [
    {
      icon: Zap,
      badgeText: "AI Time-Blocker",
      badgeVariant: "secondary",
      title: "AI Syllabus-Aware Day Optimizer",
      description:
        "Stop wasting 45 minutes organizing your calendar. Our AI engine inspects exam countdowns, syllabus gaps, and task durations to build an optimal non-overlapping evening schedule.",
    },
    {
      icon: BrainCircuit,
      badgeText: "Smart Breakdown",
      badgeVariant: "primary",
      title: "AI Task Auto-Fill & Gap Analysis",
      description:
        "Type a brief assignment topic and let AI detect the course, estimate realistic minutes, assign exam-weighted priority, and generate 3–5 concrete study steps.",
    },
    {
      icon: Clock,
      badgeText: "Deep Work Flow",
      badgeVariant: "success",
      title: "Pomodoro Timer & Active Recall Coach",
      description:
        "Run 25-minute deep-work sprints with AI-generated active-recall checkpoints for your chosen subject, automatically persisting hours to your syllabus tracker.",
    },
  ];

  const testimonials = [
    {
      quote:
        "Before StudyFlow, I was drowning in OS and DSA assignments. The Auto-Schedule button feels like having an executive assistant who knows my exam schedule.",
      name: "Rohan Patel",
      role: "3rd Year CS Undergrad",
      rating: 5,
    },
    {
      quote:
        "The best parts of Motion and Sunsama combined, without the enterprise fluff. Perfect for engineering students juggling 5 heavy technical subjects.",
      name: "Sneha Nair",
      role: "Information Technology Senior",
      rating: 5,
    },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top Navigation */}
      <header className="border-b border-slate-200/80 bg-surface/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-xl tracking-tight text-textPrimary">
                Study<span className="text-primary">Flow</span>
              </span>
              <span className="hidden sm:inline-block ml-2 text-xs text-textSecondary font-medium">
                • Motion for Students
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Sign In
              </Button>
            </Link>
            <Link href="/sign-up">
              <Button variant="outline" size="sm">
                Sign Up
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="primary" size="sm" iconRight={ArrowRight}>
                Open App
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-20 md:pt-24 md:pb-28">
        {/* Ambient Gradient Glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-blue-400/20 to-purple-400/20 blur-3xl -z-10 rounded-full pointer-events-none" />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 mb-6 text-xs font-semibold text-primary shadow-sm">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Inspired by Motion (YC W20) & Sunsama</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-textPrimary tracking-tight leading-[1.15] mb-6">
            Never Decide <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-indigo-600 to-secondary">What to Study</span> Again.
          </h1>

          <p className="text-lg sm:text-xl text-textSecondary max-w-2xl mx-auto mb-10 leading-relaxed font-normal">
            The intelligent study planner that turns your pending engineering tasks, coding assignments, and exam deadlines into an <strong>auto-timeblocked daily calendar</strong> in one click.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-14">
            <Link href="/dashboard" className="w-full sm:w-auto">
              <Button
                variant="primary"
                size="lg"
                icon={Zap}
                className="w-full sm:w-auto text-base shadow-lg shadow-blue-600/25"
              >
                Auto-Schedule My Day
              </Button>
            </Link>
            <Link href="/planner" className="w-full sm:w-auto">
              <Button
                variant="outline"
                size="lg"
                icon={Calendar}
                className="w-full sm:w-auto text-base"
              >
                View Study Planner
              </Button>
            </Link>
          </div>

          {/* Trust Metric Badges */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-textSecondary pt-4 border-t border-slate-200/60 max-w-2xl mx-auto">
            <span className="flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-accent fill-accent" />
              <span>Live Study Streaks</span>
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Weighted Exam Algorithms</span>
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-primary" />
              <span>Zero Calendar Tetris</span>
            </span>
          </div>
        </div>
      </section>

      {/* Feature Cards Section */}
      <section className="py-16 bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <Badge variant="primary" size="md" className="mb-3">
              Core Capabilities
            </Badge>
            <h2 className="text-3xl font-bold text-textPrimary tracking-tight">
              Engineered For Academic Mastery
            </h2>
            <p className="text-textSecondary mt-3 text-base">
              Built from first principles for students preparing for high-stakes technical semesters.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featureList.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <Card
                  key={idx}
                  hoverable
                  className="flex flex-col justify-between p-7 bg-slate-50/50 border-slate-200 hover:border-blue-200"
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-primary shadow-sm">
                        <Icon className="w-6 h-6" />
                      </div>
                      <Badge variant={feature.badgeVariant} size="sm">
                        {feature.badgeText}
                      </Badge>
                    </div>
                    <h3 className="text-lg font-bold text-textPrimary mb-2.5">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-textSecondary leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Mock Preview Callout */}
      <section className="py-20 bg-background">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <Card className="p-8 sm:p-10 border-2 border-primary/20 bg-gradient-to-b from-white to-blue-50/30 shadow-xl">
            <div className="flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="space-y-4 max-w-xl">
                <Badge variant="secondary" size="md">
                  Experience The Difference
                </Badge>
                <h2 className="text-2xl sm:text-3xl font-bold text-textPrimary tracking-tight">
                  Ready to optimize your study schedule?
                </h2>
                <p className="text-textSecondary text-sm sm:text-base leading-relaxed">
                  Join hundreds of students turning unstructured study chaos into high-yield, structured deep-work timeblocks.
                </p>
                <div className="flex items-center gap-3 pt-2">
                  <Link href="/dashboard">
                    <Button variant="primary" size="md" icon={Zap}>
                      Launch Dashboard
                    </Button>
                  </Link>
                  <Link href="/sign-up">
                    <Button variant="outline" size="md">
                      Create Free Account
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Stat Highlight Box */}
              <div className="w-full md:w-64 bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4 shrink-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    Daily Efficiency
                  </span>
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                </div>
                <div>
                  <div className="text-3xl font-extrabold text-textPrimary">+3.5 hrs</div>
                  <p className="text-xs text-textSecondary mt-0.5">Average focus gained per student</p>
                </div>
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                  <span>Syllabus on track:</span>
                  <strong className="text-emerald-700">68% avg</strong>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-textSecondary">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="font-semibold text-textPrimary">StudyFlow</span>
            <span>— Multi-User AI Study Planner</span>
          </div>
          <div className="flex items-center gap-6 flex-wrap justify-center">
            <span>Built with Next.js, Tailwind CSS & AI</span>
            <Link href="/dashboard" className="text-primary hover:underline">
              Dashboard
            </Link>
            <Link href="/planner" className="text-primary hover:underline">
              Planner
            </Link>
            <Link href="/timer" className="text-primary hover:underline">
              Focus Timer
            </Link>
            <Link href="/subjects" className="text-primary hover:underline">
              Subjects & AI
            </Link>
            <Link href="/chat" className="text-primary hover:underline">
              AI Chatbot
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
