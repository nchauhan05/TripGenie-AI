
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Plane,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  User,
  ArrowLeft,
} from "lucide-react";

const API_URL = "https://tripgenie-ai-vq7k.onrender.com/api/auth";

export default function Auth() {
  const location = useLocation();
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(location.pathname === "/login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint = isLogin ? "/login" : "/signup";

      const response = await axios.post(`${API_URL}${endpoint}`, {
        ...(isLogin ? {} : { name }),
        email,
        password,
      });

      const data = response.data;

      const token = data.token || data.data?.token;
      const user = data.user || data.data?.user;

      if (!token) {
        throw new Error("Authentication token was not received from server.");
      }

      localStorage.setItem("glamora_token", token);

      if (user) {
        localStorage.setItem("glamora_user", JSON.stringify(user));
      }

      navigate("/dashboard");
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#080d19] text-white">
      {/* Left section */}
      <div className="relative hidden w-1/2 overflow-hidden lg:block">
        <img
          src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1400"
          alt="Beautiful mountain travel destination"
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-br from-[#071321]/90 via-[#071321]/60 to-cyan-950/70" />

        <div className="relative flex h-full flex-col justify-between p-12">
          <Link to="/" className="flex items-center gap-3">
            <div className="rounded-xl bg-cyan-400 p-3 text-[#08111f]">
              <Plane size={25} />
            </div>
            <span className="text-2xl font-extrabold">
              Trip<span className="text-cyan-400">Genie</span>
            </span>
          </Link>

          <div className="max-w-lg">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-200">
              <Sparkles size={16} />
              Your journey, intelligently planned
            </div>

            <h1 className="text-5xl font-black leading-tight">
              Discover places.
              <br />
              Create memories.
              <br />
              <span className="text-cyan-300">Travel smarter.</span>
            </h1>

            <p className="mt-6 max-w-md text-lg leading-8 text-gray-200">
              Let AI turn your travel dreams into personalized itineraries
              that match your budget and style.
            </p>
          </div>

          <p className="text-sm text-gray-300">
            Your next adventure is waiting for you.
          </p>
        </div>
      </div>

      {/* Right section */}
      <div className="flex min-h-screen w-full items-center justify-center px-6 py-12 lg:w-1/2">
        <div className="w-full max-w-md">
          <Link
            to="/"
            className="mb-10 inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-cyan-300"
          >
            <ArrowLeft size={17} />
            Back to home
          </Link>

          <div className="mb-8 lg:hidden">
            <Link to="/" className="flex items-center gap-2">
              <div className="rounded-xl bg-cyan-400 p-2 text-[#08111f]">
                <Plane size={22} />
              </div>
              <span className="text-2xl font-extrabold">
                Trip<span className="text-cyan-400">Genie</span>
              </span>
            </Link>
          </div>

          <div className="mb-8">
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-cyan-400">
              <Sparkles size={16} />
              WELCOME TO TRIPGENIE
            </p>

            <h2 className="text-4xl font-extrabold">
              {isLogin ? "Welcome back!" : "Create account"}
            </h2>

            <p className="mt-3 text-gray-400">
              {isLogin
                ? "Sign in to continue planning your adventures."
                : "Join TripGenie and start planning smarter trips."}
            </p>
          </div>

          <div className="mb-7 grid grid-cols-2 rounded-xl border border-white/10 bg-white/[0.04] p-1">
            <button
              type="button"
              onClick={() => {
                setIsLogin(true);
                setError("");
                navigate("/login", { replace: true });
              }}
              className={`rounded-lg py-3 text-sm font-bold transition ${
                isLogin
                  ? "bg-cyan-400 text-[#08111f]"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Login
            </button>

            <button
              type="button"
              onClick={() => {
                setIsLogin(false);
                setError("");
                navigate("/signup", { replace: true });
              }}
              className={`rounded-lg py-3 text-sm font-bold transition ${
                !isLogin
                  ? "bg-cyan-400 text-[#08111f]"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Sign Up
            </button>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLogin && (
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-300">
                  Full Name
                </label>
                <div className="relative">
                  <User
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                  />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    required
                    className="w-full rounded-xl border border-white/10 bg-[#111c2e] py-4 pl-12 pr-4 text-white outline-none transition placeholder:text-gray-600 focus:border-cyan-400"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-300">
                Email Address
              </label>
              <div className="relative">
                <Mail
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#111c2e] py-4 pl-12 pr-4 text-white outline-none transition placeholder:text-gray-600 focus:border-cyan-400"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-300">
                Password
              </label>
              <div className="relative">
                <Lock
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  minLength={6}
                  className="w-full rounded-xl border border-white/10 bg-[#111c2e] py-4 pl-12 pr-12 text-white outline-none transition placeholder:text-gray-600 focus:border-cyan-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 py-4 font-bold text-[#08111f] transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Please wait..."
                : isLogin
                  ? "Login to TripGenie"
                  : "Create My Account"}
              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-gray-500">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError("");
                navigate(isLogin ? "/signup" : "/login", { replace: true });
              }}
              className="font-bold text-cyan-400 hover:text-cyan-300"
            >
              {isLogin ? "Sign up" : "Login"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
