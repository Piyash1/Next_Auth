import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ShieldCheck, User, LogOut, Settings, Users } from "lucide-react";

/**
 * Dashboard Placeholder Page
 * Protected by middleware
 */
export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 flex flex-col relative overflow-hidden">
      {/* Background Glows */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-violet-600/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/5 blur-[120px] rounded-full" />
      </div>

      {/* Dashboard Top Nav */}
      <header className="h-16 border-b border-white/5 bg-black/40 backdrop-blur-xl px-6 flex items-center justify-between relative z-10">
        <Link
          href="/"
          className="flex items-center gap-2 group cursor-pointer hover:opacity-90 transition-opacity"
        >
          <div className="w-8 h-8 bg-linear-to-tr from-violet-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(139,92,246,0.3)]">
            <ShieldCheck className="text-white w-5 h-5" />
          </div>
          <span className="font-black tracking-tighter text-lg">
            COSMIC<span className="text-violet-500">DASH</span>
          </span>
        </Link>
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            className="text-zinc-400 hover:text-white hover:bg-white/5"
          >
            <User className="w-5 h-5" />
          </Button>
          <Button
            variant="outline"
            className="gap-2 border-white/10 hover:bg-white/5 hover:border-white/20"
          >
            <LogOut className="w-4 h-4" />
            Eject
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-8 max-w-7xl mx-auto w-full space-y-10 relative z-10">
        <div className="space-y-2">
          <h1 className="text-4xl font-black tracking-tighter text-white">
            Project Nebula
          </h1>
          <p className="text-zinc-400 text-lg font-medium">
            You are currently within a protected frequency. Only verified
            entities can access this sector.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <StatCard
            title="Active Nodes"
            value="12"
            icon={<Settings className="w-6 h-6" />}
          />
          <StatCard
            title="Fleet Members"
            value="4"
            icon={<Users className="w-6 h-6" />}
          />
          <StatCard
            title="Shield Status"
            value="Online"
            icon={<ShieldCheck className="w-6 h-6 text-green-400" />}
          />
        </div>

        {/* Action Link */}
        <div className="p-12 rounded-[2.5rem] border border-white/5 bg-zinc-900/40 backdrop-blur-sm flex flex-col items-center justify-center text-center space-y-6 shadow-2xl">
          <div className="w-20 h-20 bg-violet-500/10 border border-violet-500/20 rounded-full flex items-center justify-center animate-pulse">
            <ShieldCheck className="w-10 h-10 text-violet-400" />
          </div>
          <div className="space-y-2">
            <p className="text-2xl font-bold text-white">Systems Nominal</p>
            <p className="text-zinc-400 max-w-md">
              Your encryption keys are synced across the multiverse.
            </p>
          </div>
          <Link href="/api-docs">
            <Button
              variant="premium"
              className="h-12 px-8 font-bold shadow-[0_0_30px_rgba(139,92,246,0.2)]"
            >
              Access API Docs
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="p-8 rounded-3xl border border-white/5 bg-zinc-900/40 hover:border-violet-500/30 transition-all shadow-xl group">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-sm font-bold text-zinc-500 uppercase tracking-widest">
            {title}
          </p>
          <p className="text-3xl font-black text-white">{value}</p>
        </div>
        <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-zinc-400 group-hover:text-violet-400 transition-colors">
          {icon}
        </div>
      </div>
    </div>
  );
}
