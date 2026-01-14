import LoginForm from "@/components/auth/login-form";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";

export const metadata = {
  title: "Login",
  description: "Sign in to your account.",
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center">
          <Loader2 className="animate-spin" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
