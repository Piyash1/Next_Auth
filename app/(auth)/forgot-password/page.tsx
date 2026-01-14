"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  forgotPasswordSchema,
  ForgotPasswordInput,
} from "@/lib/modules/auth/auth.schema";
import { Loader2, Mail, ArrowLeft, ShieldCheck } from "lucide-react";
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
import Link from "next/link";
import { toast } from "sonner";

/**
 * Forgot Password Page
 * Requests a password reset link via email
 */
export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  async function onSubmit(data: ForgotPasswordInput) {
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (response.ok) {
        setIsSubmitted(true);
        toast.success("Reset signal transmitted!");
      } else {
        toast.error(result.error || "Failed to initiate reset sequence");
      }
    } catch (error) {
      toast.error("Critical communication failure");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] bg-black/40 backdrop-blur-2xl">
      <CardHeader className="space-y-1">
        <div className="flex justify-center mb-4">
          <div className="w-12 h-12 bg-violet-600/20 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.2)]">
            <Mail className="text-violet-500 w-6 h-6" />
          </div>
        </div>
        <CardTitle className="text-3xl font-black tracking-tighter text-center text-white uppercase">
          Signal Recovery
        </CardTitle>
        <CardDescription className="text-center text-zinc-400">
          Enter your frequency identifier to reset your access key
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isSubmitted ? (
          <div className="space-y-6 text-center py-4">
            <p className="text-zinc-300 font-medium">
              A recovery link has been dispatched to your terminal. Check your
              transmission inbox.
            </p>
            <Button
              variant="outline"
              className="w-full border-white/10 hover:bg-white/5 h-12"
              onClick={() => setIsSubmitted(false)}
            >
              Retry Transmission
            </Button>
          </div>
        ) : (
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
              <Button
                type="submit"
                className="w-full h-12 font-bold text-base rounded-xl shadow-[0_0_20px_rgba(139,92,246,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all"
                disabled={isLoading}
                variant="premium"
              >
                {isLoading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                Transmit Signal
              </Button>
            </form>
          </Form>
        )}
      </CardContent>
      <CardFooter>
        <Link
          href="/login"
          className="flex items-center justify-center w-full gap-2 text-sm text-zinc-500 hover:text-white transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Portal Entry
        </Link>
      </CardFooter>
    </Card>
  );
}
