
import { Link } from "react-router-dom";
import {
  MapPin,
  Sparkles,
  Plane,
  Compass,
  Wallet,
  CalendarDays,
  ArrowRight,
  Globe2,
  Menu,
} from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#080d19] text-white">
      {/* Navbar */}
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <Link to="/" className="flex items-center gap-2">
          <div className="rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 p-2">
            <Plane size={23} className="text-white" />
          </div>
          <span className="text-2xl font-extrabold tracking-tight">
            Trip<span className="text-cyan-400">Genie</span>
          </span>
        </Link>

        <div className="hidden items-center gap-8 text-sm text-gray-300 md:flex">
          <a href="#features" className="transition hover:text-cyan-400">Features</a>
          <a href="#how-it-works" className="transition hover:text-cyan-400">How it works</a>
          <a href="#about" className="transition hover:text-cyan-400">About</a>
        </div>

        <div className="hidden items-center gap-4 md:flex">
          <Link to="/login" className="text-sm font-semibold text-gray-200 hover:text-cyan-400">
            Login
          </Link>
          <Link
            to="/signup"
            className="rounded-full bg-cyan-400 px-6 py-3 text-sm font-bold text-[#08111f] transition hover:bg-cyan-300"
          >
            Get Started
          </Link>
        </div>

        <Link to="/login" className="md:hidden">
          <Menu size={25} />
        </Link>
      </nav>

      {/* Hero */}
      <main>
        <section className="relative overflow-hidden px-6 pb-24 pt-16 md:pt-24">
          <div className="pointer-events-none absolute left-1/2 top-10 h-96 w-96 -translate-x-1/2 rounded-full bg-cyan-500/10 blur-[120px]" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-14 md:grid-cols-2">
            <div>
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-2 text-sm text-cyan-300">
                <Sparkles size={16} />
                Your personal AI travel planner
              </div>

              <h1 className="max-w-2xl text-5xl font-black leading-tight tracking-tight md:text-7xl">
                Your next trip,
                <span className="block bg-gradient-to-r from-cyan-300 to-blue-500 bg-clip-text text-transparent">
                  planned by AI.
                </span>
              </h1>

              <p className="mt-7 max-w-xl text-lg leading-8 text-gray-400">
                Tell us where you want to go, your budget and travel style.
                TripGenie creates a personalized travel itinerary in seconds.
              </p>

              <div className="mt-9 flex flex-wrap gap-4">
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-2 rounded-full bg-cyan-400 px-7 py-4 font-bold text-[#08111f] transition hover:-translate-y-1 hover:bg-cyan-300"
                >
                  Plan My Trip <ArrowRight size={19} />
                </Link>

                <a
                  href="#features"
                  className="rounded-full border border-white/15 px-7 py-4 font-semibold text-white transition hover:border-cyan-400/60"
                >
                  Explore Features
                </a>
              </div>

              <div className="mt-12 flex flex-wrap gap-7 text-sm text-gray-400">
                <div className="flex items-center gap-2">
                  <Sparkles size={17} className="text-cyan-400" />
                  AI-powered planning
                </div>
                <div className="flex items-center gap-2">
                  <Wallet size={17} className="text-cyan-400" />
                  Budget friendly
                </div>
              </div>
            </div>

            {/* Travel preview */}
            <div className="relative mx-auto w-full max-w-lg">
              <div className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-cyan-500/20 to-blue-600/20 blur-2xl" />

              <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#111c2e] p-5 shadow-2xl">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-400">Your next adventure</p>
                    <h2 className="mt-1 text-2xl font-bold">Explore Manali</h2>
                  </div>
                  <div className="rounded-xl bg-cyan-400/10 p-3 text-cyan-300">
                    <Compass size={25} />
                  </div>
                </div>

                <div className="mt-5 overflow-hidden rounded-2xl">
                  <img
                    src="https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=1000"
                    alt="Beautiful mountains in Manali"
                    className="h-64 w-full object-cover"
                  />
                </div>

                <div className="mt-5 grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-white/5 p-3">
                    <CalendarDays size={19} className="text-cyan-400" />
                    <p className="mt-2 text-lg font-bold">3 Days</p>
                    <p className="text-xs text-gray-400">Duration</p>
                  </div>
                  <div className="rounded-xl bg-white/5 p-3">
                    <Wallet size={19} className="text-cyan-400" />
                    <p className="mt-2 text-lg font-bold">₹15K</p>
                    <p className="text-xs text-gray-400">Budget</p>
                  </div>
                  <div className="rounded-xl bg-white/5 p-3">
                    <MapPin size={19} className="text-cyan-400" />
                    <p className="mt-2 text-lg font-bold">5 Stops</p>
                    <p className="text-xs text-gray-400">Places</p>
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-3 rounded-xl border border-cyan-400/20 bg-cyan-400/5 p-4">
                  <Sparkles className="shrink-0 text-cyan-300" size={21} />
                  <p className="text-sm text-gray-300">
                    Your personalized adventure is just one click away!
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="border-t border-white/5 bg-[#0b1322] px-6 py-24">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto mb-14 max-w-2xl text-center">
              <p className="font-semibold uppercase tracking-[0.2em] text-cyan-400">
                Why TripGenie?
              </p>
              <h2 className="mt-4 text-3xl font-extrabold md:text-5xl">
                Travel planning, made simple.
              </h2>
              <p className="mt-4 text-gray-400">
                Everything you need to plan your next adventure in one place.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {[
                {
                  icon: Sparkles,
                  title: "AI-Powered Itinerary",
                  description: "Get a personalized day-wise travel plan based on your preferences.",
                },
                {
                  icon: Wallet,
                  title: "Smart Budget Planner",
                  description: "Understand your estimated expenses and plan within your budget.",
                },
                {
                  icon: MapPin,
                  title: "Discover Places",
                  description: "Find interesting destinations and activities for your journey.",
                },
              ].map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="rounded-2xl border border-white/10 bg-[#111c2e] p-8 transition hover:-translate-y-1 hover:border-cyan-400/40"
                  >
                    <div className="mb-6 inline-flex rounded-xl bg-cyan-400/10 p-4 text-cyan-300">
                      <Icon size={27} />
                    </div>
                    <h3 className="text-xl font-bold">{feature.title}</h3>
                    <p className="mt-3 leading-7 text-gray-400">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="px-6 py-24">
          <div className="mx-auto max-w-5xl text-center">
            <p className="font-semibold uppercase tracking-[0.2em] text-cyan-400">
              Simple process
            </p>
            <h2 className="mt-4 text-3xl font-extrabold md:text-5xl">
              Three steps to your next trip
            </h2>

            <div className="mt-14 grid gap-8 md:grid-cols-3">
              {[
                ["01", "Choose Destination", "Enter your destination, budget and travel preferences."],
                ["02", "Let AI Plan", "TripGenie creates your personalized travel itinerary."],
                ["03", "Start Exploring", "Save your plan and get ready for your adventure."],
              ].map(([number, title, description]) => (
                <div key={number} className="rounded-2xl border border-white/10 bg-white/[0.03] p-7">
                  <p className="text-4xl font-black text-cyan-400">{number}</p>
                  <h3 className="mt-5 text-xl font-bold">{title}</h3>
                  <p className="mt-3 leading-7 text-gray-400">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section id="about" className="px-6 pb-24">
          <div className="mx-auto max-w-5xl rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-cyan-500/15 to-blue-600/10 px-7 py-16 text-center md:px-16">
            <Globe2 size={40} className="mx-auto text-cyan-300" />
            <h2 className="mt-6 text-3xl font-extrabold md:text-5xl">
              Your journey starts here.
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-gray-300">
              Stop spending hours planning. Let TripGenie help you create your next memorable trip.
            </p>
            <Link
              to="/signup"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-cyan-400 px-8 py-4 font-bold text-[#08111f] transition hover:bg-cyan-300"
            >
              Get Started for Free <ArrowRight size={19} />
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-sm text-gray-500 md:flex-row">
          <p>© 2026 TripGenie AI. All rights reserved.</p>
          <p>Made for travelers, powered by AI.</p>
        </div>
      </footer>
    </div>
  );
}
