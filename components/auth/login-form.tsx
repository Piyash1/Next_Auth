"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { loginSchema, LoginInput } from "@/lib/modules/auth/auth.schema";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import Link from "next/link";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

/**
 * Login Form Component
 * Handles user authentication with JWT feedback
 */
export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);

  // Auto-fill email if passed from registration
  const emailFromQuery = searchParams.get("email") || "";

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: emailFromQuery,
      password: "",
    },
  });

  // Track email verification success from redirect
  useEffect(() => {
    if (searchParams.get("verified") === "true") {
      toast.success("Email verified! You can now log in.");
    }
  }, [searchParams]);

  async function onSubmit(data: LoginInput) {
    setIsLoading(true);
    try {
      const result = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (result?.error) {
        throw new Error(
          result.error === "CredentialsSignin"
            ? "Invalid email or password"
            : result.error
        );
      }

      toast.success("Successfully logged into the multiverse!");
      router.push("/dashboard");
      router.refresh(); // Ensure session is updated
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Portal link failed"
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] bg-black/40 backdrop-blur-2xl">
      <CardHeader className="space-y-1">
        <CardTitle className="text-3xl font-black tracking-tighter text-center text-white">
          Portal Entry
        </CardTitle>
        <CardDescription className="text-center text-zinc-400">
          Sync your identity with the cosmic network
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6">
        {/* Social Login Section */}
        <div className="grid gap-2">
          <Button
            variant="outline"
            className="w-full h-12 border-white/10 bg-white/5 hover:bg-white/10 text-white"
            disabled={isLoading}
            onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
          >
            <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.26.81-.58z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            Google Identity
          </Button>
        </div>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <Separator className="bg-white/10" />
          </div>
          <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-widest">
            <span className="bg-[#0c0c0c] px-3 text-zinc-500">
              Or Manual Link
            </span>
          </div>
        </div>

        {/* Email/Password Form */}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel className="text-zinc-300">
                    Identifier Email
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="commander@alliance.mil"
                      {...field}
                      className="h-12 bg-white/5 border-white/10 text-white placeholder:text-zinc-600 focus:border-violet-500/50 transition-all"
                    />
                  </FormControl>
                  <FormMessage className="text-red-400" />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <FormLabel className="text-zinc-300">Access Key</FormLabel>
                    <Link
                      href="/forgot-password"
                      className="text-xs text-violet-400 hover:text-violet-300 transition-colors font-bold"
                    >
                      Reset?
                    </Link>
                  </div>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="••••••••"
                      {...field}
                      className="h-12 bg-white/5 border-white/10 text-white placeholder:text-zinc-600 focus:border-violet-500/50 transition-all"
                    />
                  </FormControl>
                  <FormMessage className="text-red-400" />
                </FormItem>
              )}
            />
            <Button
              type="submit"
              className="w-full h-12 font-bold text-base rounded-xl shadow-[0_0_20px_rgba(139,92,246,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all"
              disabled={isLoading}
              variant="premium"
            >
              {isLoading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
              Verify Identity
            </Button>
          </form>
        </Form>
      </CardContent>
      <CardFooter className="flex flex-wrap items-center justify-center gap-1 text-sm text-zinc-500">
        New to the universe?{" "}
        <Link
          href="/register"
          className="text-violet-400 font-bold hover:text-violet-300 transition-colors underline-offset-4"
        >
          Join Now
        </Link>
      </CardFooter>
    </Card>
  );
}
