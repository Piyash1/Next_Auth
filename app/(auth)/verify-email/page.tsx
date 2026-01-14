"use client";

import { useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Loader2, CheckCircle2, XCircle, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { toast } from "sonner";

/**
 * Verify Email Page
 * Lands here from email link, automatically triggers API verification
 */
export default function VerifyEmailPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");

  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading"
  );
  const [message, setMessage] = useState("");

  const verify = useCallback(async () => {
    if (!token) {
      setStatus("error");
      setMessage("Invalid or missing verification signal.");
      return;
    }

    try {
      const response = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });

      const result = await response.json();

      if (response.ok) {
        setStatus("success");
        setMessage(result.message || "Email verified! Redirecting to login...");
        toast.success("Identity verified in the multiverse.");

        // Auto-redirect to login after success
        setTimeout(() => {
          router.push(`/login?verified=true&email=${result.data?.email || ""}`);
        }, 3000);
      } else {
        setStatus("error");
        setMessage(result.error || "Verification sequence failed.");
        toast.error(result.error || "Verification failed");
      }
    } catch (err) {
      setStatus("error");
      setMessage("Critical connection error during verification.");
      toast.error("An unexpected error occurred");
    }
  }, [token, router]);

  useEffect(() => {
    verify();
  }, [verify]);

  return (
    <div className="flex flex-col items-center justify-center space-y-8 text-center p-6 bg-black/40 backdrop-blur-2xl rounded-[2.5rem] border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
      <div className="w-20 h-20 bg-violet-600/20 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(139,92,246,0.2)]">
        {status === "loading" && (
          <Loader2 className="w-10 h-10 text-violet-500 animate-spin" />
        )}
        {status === "success" && (
          <CheckCircle2 className="w-10 h-10 text-green-500" />
        )}
        {status === "error" && <XCircle className="w-10 h-10 text-red-500" />}
      </div>

      <div className="space-y-3">
        <h1 className="text-3xl font-black tracking-tighter text-white uppercase flex items-center justify-center gap-2">
          {status === "loading" && "Authenticating Signal"}
          {status === "success" && (
            <>
              Frequency Locked{" "}
              <ShieldCheck className="w-8 h-8 text-violet-500" />
            </>
          )}
          {status === "error" && "Identity Mismatch"}
        </h1>
        <p className="text-zinc-400 font-medium max-w-xs mx-auto leading-relaxed">
          {status === "loading" &&
            "Establishing secure connection to the central core..."}
          {status === "success" &&
            "Your digital identity has been recognized. Syncing portal access."}
          {status === "error" && message}
        </p>
      </div>

      {(status === "error" || status === "success") && (
        <Link href="/login">
          <Button
            variant={status === "success" ? "premium" : "outline"}
            className="h-12 px-8 font-bold rounded-xl transition-all hover:scale-105"
          >
            {status === "success" ? "Manual Portal Entry" : "Return to Portal"}
          </Button>
        </Link>
      )}
    </div>
  );
}
