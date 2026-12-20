import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { AuthProvider } from "../context/AuthContext";
import { StudyProvider } from "../context/StudyContext";
import Toast from "../components/Toast";
import FloatingChatbot from "../components/FloatingChatbot";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "StudyFlow – AI Smart Study Planner | Motion-Style Auto-Scheduling",
  description:
    "Full-stack AI-powered time-blocking and study task optimizer for university students. Inspired by Motion and Sunsama.",
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider
      signInUrl="/login"
      signUpUrl="/sign-up"
      signInFallbackRedirectUrl="/dashboard"
      signUpFallbackRedirectUrl="/dashboard"
      afterSignOutUrl="/"
    >
      <html lang="en" className="h-full">
        <head>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link
            rel="preconnect"
            href="https://fonts.gstatic.com"
            crossOrigin="anonymous"
          />
          <link
            href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap"
            rel="stylesheet"
          />
        </head>
        <body className="min-h-full flex flex-col bg-background text-textPrimary antialiased selection:bg-primary-light selection:text-primary">
          <AuthProvider>
            <StudyProvider>
              {children}
              <Toast />
              <FloatingChatbot />
            </StudyProvider>
          </AuthProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
