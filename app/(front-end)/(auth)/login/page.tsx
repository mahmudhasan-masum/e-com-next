"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

export default function AuthPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const getRedirectPath = () => {
    const redirectTo = searchParams.get("redirectTo");

    if (
      redirectTo &&
      redirectTo.startsWith("/") &&
      !redirectTo.startsWith("//")
    ) {
      return redirectTo;
    }

    return "/";
  };

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setMessage("");

    const formData = new FormData(e.currentTarget);

    const name = (formData.get("name") as string)?.trim();
    const email = (formData.get("email") as string).trim();
    const password = formData.get("password") as string;
    const terms = formData.get("terms");

    try {
      // SIGN UP
      if (!isLogin) {
        if (!terms) {
          setError("Please accept Terms & Conditions.");
          return;
        }

        if (password.length < 8) {
          setError("Password must be at least 8 characters.");
          return;
        }

        const { error } = await authClient.signUp.email({
          name,
          email,
          password,
        });

        if (error) {
          throw new Error(error.message);
        }

        setMessage("Registration successful! You can now login.");
        setIsLogin(true);

        return;
      }

      // LOGIN
      const { error } = await authClient.signIn.email({
        email,
        password,
      });

      if (error) {
        throw new Error(error.message);
      }

      // Get logged-in user session
      const { data: sessionData } = await authClient.getSession();

      // Admin redirect
      if (sessionData?.user?.role === "admin") {
        router.replace("/back-end");
      } else {
        router.replace(getRedirectPath());
      }

      router.refresh();

    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-10">

      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border p-8">

        {/* Header */}
        <div className="text-center mb-7">

          <h1 className="text-3xl font-bold text-slate-900">
            {isLogin ? "Welcome Back!" : "Create Account"}
          </h1>

          <p className="text-slate-500 mt-2">
            {isLogin
              ? "Login to continue shopping"
              : "Create an account to get started"}
          </p>

        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl mb-7">

          <button
            type="button"
            onClick={() => {
              setIsLogin(true);
              setError("");
              setMessage("");
            }}
            className={`py-3 rounded-lg font-semibold transition ${isLogin
                ? "bg-white text-blue-600 shadow"
                : "text-slate-500"
              }`}
          >
            Login
          </button>

          <button
            type="button"
            onClick={() => {
              setIsLogin(false);
              setError("");
              setMessage("");
            }}
            className={`py-3 rounded-lg font-semibold transition ${!isLogin
                ? "bg-white text-blue-600 shadow"
                : "text-slate-500"
              }`}
          >
            Sign Up
          </button>

        </div>

        {/* Messages */}
        {error && (
          <div className="mb-5 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-lg bg-green-50 border border-green-200 p-3 text-sm text-green-700">
            {message}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Name */}
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium mb-2">
                Full Name
              </label>

              <div className="relative">
                <User
                  className="absolute left-3 top-3.5 text-slate-400"
                  size={20}
                />

                <input
                  name="name"
                  type="text"
                  placeholder="Enter your name"
                  required
                  minLength={2}
                  className="w-full pl-11 pr-4 py-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          )}

          {/* Email */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Email Address
            </label>

            <div className="relative">
              <Mail
                className="absolute left-3 top-3.5 text-slate-400"
                size={20}
              />

              <input
                name="email"
                type="email"
                placeholder="Enter your email"
                required
                autoComplete="email"
                className="w-full pl-11 pr-4 py-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Password
            </label>

            <div className="relative">
              <Lock
                className="absolute left-3 top-3.5 text-slate-400"
                size={20}
              />

              <input
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                required
                minLength={8}
                autoComplete={
                  isLogin ? "current-password" : "new-password"
                }
                className="w-full pl-11 pr-12 py-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3.5 text-slate-400"
              >
                {showPassword ? (
                  <EyeOff size={20} />
                ) : (
                  <Eye size={20} />
                )}
              </button>
            </div>
          </div>

          {/* Remember / Forgot */}
          {isLogin && (
            <div className="flex justify-between items-center text-sm">

              <label className="flex items-center gap-2 text-slate-600">
                <input type="checkbox" />
                Remember me
              </label>

              <Link
                href="/forgot-password"
                className="text-blue-600 hover:underline"
              >
                Forgot Password?
              </Link>

            </div>
          )}

          {/* Terms */}
          {!isLogin && (
            <label className="flex items-start gap-2 text-sm text-slate-500">

              <input
                type="checkbox"
                name="terms"
                value="accepted"
                required
                className="mt-1"
              />

              <span>
                I agree to the Terms & Conditions and Privacy Policy.
              </span>

            </label>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white py-3 rounded-xl font-semibold transition flex items-center justify-center gap-2"
          >

            {loading && (
              <Loader2 className="animate-spin" size={20} />
            )}

            {loading
              ? "Please wait..."
              : isLogin
                ? "Login"
                : "Create Account"}

          </button>

        </form>

        {/* Footer */}
        <p className="text-center text-sm text-slate-500 mt-7">

          {isLogin
            ? "Don't have an account?"
            : "Already have an account?"}

          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError("");
              setMessage("");
            }}
            className="text-blue-600 font-semibold ml-1 hover:underline"
          >
            {isLogin ? "Sign Up" : "Login"}
          </button>

        </p>

      </div>
    </div>
  );
}