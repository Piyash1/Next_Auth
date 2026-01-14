import React from "react";

/**
 * Centered layout for authentication pages
 * Includes a beautiful gradient background and smooth transitions
 */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#050505] px-4 relative overflow-hidden">
      {/* Deep Space Background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-violet-600/20 blur-[150px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-indigo-600/20 blur-[150px] rounded-full animate-pulse" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.05)_0%,transparent_70%)]" />
      </div>

      {/* Glassmorphism Card Container */}
      <div className="relative z-10 w-full max-w-md animate-in fade-in zoom-in duration-700">
        {children}
      </div>
    </div>
  );
}
