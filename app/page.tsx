"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useSession, signOut } from "next-auth/react";
import {
  ArrowRight,
  ShieldCheck,
  Zap,
  Lock,
  Code,
  LayoutDashboard,
  LogOut,
  User,
} from "lucide-react";

/**
 * Premium Landing Page
 * Showcases the authentication features and links to auth pages
 */
export default function Home() {
  const { data: session, status } = useSession();
  const isLoading = status === "loading";

  return (
    <div className="flex min-h-screen flex-col bg-[#020202] text-zinc-100 overflow-x-hidden relative">
      {/* Universal Background Effects */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-violet-600/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-600/10 blur-[120px] rounded-full" />
        <div className="absolute top-[20%] left-[20%] w-[30%] h-[30%] bg-blue-500/5 blur-[100px] rounded-full" />
      </div>

      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 bg-black/40 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 group cursor-pointer hover:opacity-90 transition-opacity"
          >
            <div className="w-10 h-10 bg-linear-to-tr from-violet-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.3)] group-hover:shadow-[0_0_30px_rgba(139,92,246,0.5)] transition-all">
              <ShieldCheck className="text-white w-6 h-6" />
            </div>
            <span className="text-2xl font-black tracking-tighter text-white">
              COSMIC<span className="text-violet-500">AUTH</span>
            </span>
          </Link>

          <div className="flex items-center gap-4">
            {isLoading ? (
              <div className="h-10 w-24 bg-white/5 animate-pulse rounded-md" />
            ) : session ? (
              <div className="flex items-center gap-3">
                <Link href="/dashboard">
                  <Button variant="premium" className="h-10 px-6 gap-2">
                    <LayoutDashboard className="w-4 h-4" />
                    Dashboard
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => signOut()}
                  className="text-zinc-400 hover:text-white hover:bg-white/5"
                >
                  <LogOut className="w-5 h-5" />
                </Button>
              </div>
            ) : (
              <>
                <Link href="/login">
                  <Button
                    variant="ghost"
                    className="text-zinc-400 hover:text-white hover:bg-white/5"
                  >
                    Sign In
                  </Button>
                </Link>
                <Link href="/register">
                  <Button
                    variant="premium"
                    className="h-10 px-6 shadow-[0_0_20px_rgba(139,92,246,0.2)]"
                  >
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center pt-40 pb-20 px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-center space-y-10 max-w-5xl"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-[10px] uppercase font-bold tracking-widest text-violet-400 mb-4">
            <span className="flex h-2 w-2 rounded-full bg-violet-500 animate-ping" />
            Next Auth v5 + Prisma 7 Engine
          </div>

          <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.9] text-white">
            The Future of <br />
            <span className="bg-clip-text text-transparent bg-linear-to-b from-white via-white to-violet-500/50 drop-shadow-[0_0_30px_rgba(255,255,255,0.1)]">
              Digital Identity
            </span>
          </h1>

          <p className="text-lg md:text-2xl text-zinc-400 max-w-2xl mx-auto leading-relaxed font-medium">
            A premium, high-performance authentication boilerplate built for
            developers who build the stars.
          </p>

          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center pt-6">
            <Link href={session ? "/dashboard" : "/register"}>
              <Button
                size="lg"
                variant="premium"
                className="h-14 px-10 text-lg font-bold rounded-2xl shadow-[0_0_40px_rgba(139,92,246,0.3)] hover:scale-105 transition-transform"
              >
                {session ? "Enter Dashboard" : "Launch Application"}{" "}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/api-docs">
              <Button
                size="lg"
                variant="outline"
                className="h-14 px-10 text-lg font-bold rounded-2xl border-white/10 hover:bg-white/5 hover:border-white/20 transition-all"
              >
                API Universe
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Floating Features */}
        <section className="mt-52 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 w-full px-4">
          <FeatureCard
            icon={<ShieldCheck className="w-12 h-12 text-violet-500" />}
            title="RBAC Protocol"
            description="Enterprise-grade role-based access control. Secure permissions at the speed of light."
          />
          <FeatureCard
            icon={<Zap className="w-12 h-12 text-indigo-400" />}
            title="Warp Speed"
            description="Powered by Next.js 16 and Prisma 7. Optimized for sub-millisecond database queries."
          />
          <FeatureCard
            icon={<Lock className="w-12 h-12 text-cyan-400" />}
            title="Void Hashing"
            description="Military-grade AES encryption. Your users' data remains safe within the cosmic void."
          />
        </section>
      </main>

      {/* Footer */}
      <footer className="py-20 border-t border-white/5 bg-black/20 mt-20 relative z-10">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-6">
          <div className="flex items-center justify-center gap-2 opacity-50 grayscale hover:grayscale-0 transition-all cursor-crosshair">
            <div className="w-6 h-6 bg-linear-to-tr from-violet-600 to-indigo-600 rounded-md flex items-center justify-center">
              <ShieldCheck className="text-white w-4 h-4" />
            </div>
            <span className="font-bold tracking-tight text-white">
              COSMICAUTH
            </span>
          </div>
          <p className="text-xs text-zinc-600 font-mono tracking-widest uppercase">
            EST. 2026 // SECURING THE MULTIVERSE
          </p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <motion.div
      whileHover={{ y: -10, scale: 1.02 }}
      className="p-10 rounded-[2.5rem] bg-zinc-900/40 border border-white/5 hover:border-violet-500/30 shadow-2xl transition-all group"
    >
      <div className="mb-6 transform group-hover:scale-110 transition-transform duration-500">
        {icon}
      </div>
      <h3 className="text-2xl font-bold text-white mb-3 tracking-tight">
        {title}
      </h3>
      <p className="text-zinc-400 leading-relaxed font-medium">{description}</p>
    </motion.div>
  );
}
