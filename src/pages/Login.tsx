import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, Mail, AlertCircle, Loader2, Eye, EyeOff } from "lucide-react";
import { useStore } from "../store/useStore";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { supabase, hasSupabaseKeys } from "../lib/supabase";

export function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const login = useStore((state) => state.login);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      if (hasSupabaseKeys) {
        // REAL LOGIN: Use Supabase Authentication
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          // Detect specific Supabase error for wrong credentials
          if (error.message === "Invalid login credentials") {
            throw new Error("Wrong password or email. Please try again.");
          }
          throw error;
        }
        
        if (data.session) {
          login(data.user); // Update global state
          navigate("/");
        }
      } else {
        // MOCK LOGIN: Fallback if Supabase is not set up yet
        console.warn("Supabase keys not found. Using mock login.");
        if (email === "founder@cuddlehub.com" && password === "cuddlehub123") {
          // Simulate network delay
          await new Promise(resolve => setTimeout(resolve, 800));
          login({ email, user_metadata: { full_name: "Sarah Founder", role: "Founder" } });
          navigate("/");
        } else {
          throw new Error("Wrong password or email. Please try again.");
        }
      }
    } catch (err: any) {
      setError(err.message || "Failed to sign in. Please check your credentials.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-stone-50">
      {/* Left Side - Login Form */}
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:flex-none lg:px-20 xl:px-24">
        <div className="mx-auto w-full max-w-sm lg:w-96">
          <div className="flex items-center gap-3">
            <img 
              src="https://www.image2url.com/r2/default/images/1776667898056-c831da1f-cfae-4f3c-bd70-cd628a1daac8.jpg" 
              alt="CuddleHub Logo" 
              className="h-16 w-16 mix-blend-multiply object-contain bg-transparent"
              referrerPolicy="no-referrer"
            />
            <h2 className="text-3xl font-bold tracking-tight text-stone-900">
              CuddleHub
            </h2>
          </div>
          
          <h2 className="mt-8 text-2xl font-bold tracking-tight text-stone-900">
            Welcome back
          </h2>
          <p className="mt-2 text-sm text-stone-600">
            Internal Client Management System
          </p>

          <div className="mt-8">
            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl flex items-start gap-3 text-sm">
                <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                <p>{error}</p>
              </div>
            )}

            <form className="space-y-6" onSubmit={handleLogin}>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-stone-700">
                  Email address
                </label>
                <div className="mt-1 relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-stone-400" />
                  </div>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    className="pl-10 bg-white"
                    placeholder="founder@cuddlehub.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-stone-700">
                  Password
                </label>
                <div className="mt-1 relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-stone-400" />
                  </div>
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    className="pl-10 pr-10 bg-white"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-stone-400 hover:text-stone-600 focus:outline-none"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    className="h-4 w-4 rounded border-stone-300 text-rose-600 focus:ring-rose-500"
                  />
                  <label htmlFor="remember-me" className="ml-2 block text-sm text-stone-900">
                    Remember me
                  </label>
                </div>

                <div className="text-sm">
                  <a href="#" className="font-medium text-rose-600 hover:text-rose-500">
                    Forgot your password?
                  </a>
                </div>
              </div>

              <div>
                <Button 
                  type="submit" 
                  className="w-full bg-rose-500 hover:bg-rose-600 text-white"
                  disabled={isLoading}
                >
                  {isLoading ? "Signing in..." : "Sign in"}
                </Button>
              </div>

              <div>
                <Button 
                  type="button" 
                  variant="outline"
                  className="w-full border-rose-200 text-rose-700 hover:bg-rose-50"
                  onClick={() => {
                    login({ email: "demo@cuddlehub.com", user_metadata: { full_name: "Demo User", role: "Demo" } });
                    navigate("/");
                  }}
                  disabled={isLoading}
                >
                  Demo Access
                </Button>
              </div>
            </form>
            
            <div className="mt-8">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-stone-200" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="bg-stone-50 px-2 text-stone-500">For internal use only</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Image */}
      <div className="hidden lg:block relative w-0 flex-1">
        <img
          className="absolute inset-0 h-full w-full object-cover"
          src="https://www.image2url.com/r2/default/images/1776379360970-9fa24e42-3d0a-4e84-804a-13e12cbeb29d.jpg"
          alt="Postpartum confinement care"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-rose-900/20 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-900/60 via-stone-900/0" />
        <div className="absolute bottom-0 left-0 right-0 p-12 text-white">
          <h3 className="text-3xl font-bold mb-2">Professional Postpartum Care</h3>
          <p className="text-rose-50 max-w-xl text-lg">
            Providing exceptional confinement care and support for mothers and their newborns during their most crucial recovery period.
          </p>
        </div>
      </div>
    </div>
  );
}
