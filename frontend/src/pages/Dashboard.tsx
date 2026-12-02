
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Plane, MapPin, CalendarDays, Wallet, Users, Sparkles,
  LogOut, Compass, ArrowRight, Mountain, Palmtree, Building2,
  Heart, Hotel, Utensils, Bus, Ticket, CheckCircle2, Lightbulb,
  Clock, Map, RotateCcw, Bookmark
} from "lucide-react";

const API_URL = "https://tripgenie-ai-vq7k.onrender.com/api/ai/generate";

type Trip = {
  _id: string;
  destination: string;
  days: number;
  budget: number;
  travelers: number;
  travelStyle: string;
  itinerary: {
    day: number;
    title: string;
    activities: string[];
    estimatedCost: number;
  }[];
  budgetBreakdown: {
    accommodation: number;
    food: number;
    transport: number;
    activities: number;
    other: number;
    total: number;
  };
};

type AIDetails = {
  destinationOverview?: string;
  bestTimeToVisit?: string;
  localFood?: string[];
  travelTips?: string[];
};

export default function Dashboard() {
  const navigate = useNavigate();

  const [destination, setDestination] = useState("");
  const [days, setDays] = useState("3");
  const [budget, setBudget] = useState("");
  const [travelers, setTravelers] = useState("2");
  const [travelStyle, setTravelStyle] = useState("Adventure");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [savedTrip, setSavedTrip] = useState<Trip | null>(null);
  const [aiDetails, setAiDetails] = useState<AIDetails | null>(null);

  const storedUser = localStorage.getItem("glamora_user");
  let userName = "Traveler";

  try {
    if (storedUser) {
      const user = JSON.parse(storedUser);
      userName = user.name || user.fullName || user.username || "Traveler";
    }
  } catch {
    userName = "Traveler";
  }

  const handleLogout = () => {
    localStorage.removeItem("glamora_token");
    localStorage.removeItem("glamora_user");
    navigate("/login");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setMessage("");
    setSavedTrip(null);
    setAiDetails(null);

    const token = localStorage.getItem("glamora_token");

    if (!token) {
      setError("Your session has expired. Please login again.");
      setLoading(false);
      navigate("/login");
      return;
    }

    try {
      const response = await axios.post(
        API_URL,
        {
          destination: destination.trim(),
          days: Number(days),
          budget: Number(budget),
          travelers: Number(travelers),
          travelStyle,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setSavedTrip(response.data.trip);
      setAiDetails(response.data.aiDetails || null);
      setMessage(response.data.message || "Your AI trip plan is ready!");
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Unable to generate your AI trip. Please check the backend and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setDestination("");
    setDays("3");
    setBudget("");
    setTravelers("2");
    setTravelStyle("Adventure");
    setMessage("");
    setError("");
    setSavedTrip(null);
    setAiDetails(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const formatCurrency = (amount: number) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  const budgetItems = [
    { name: "Accommodation", value: savedTrip?.budgetBreakdown?.accommodation, icon: Hotel },
    { name: "Food", value: savedTrip?.budgetBreakdown?.food, icon: Utensils },
    { name: "Transport", value: savedTrip?.budgetBreakdown?.transport, icon: Bus },
    { name: "Activities", value: savedTrip?.budgetBreakdown?.activities, icon: Ticket },
    { name: "Other Expenses", value: savedTrip?.budgetBreakdown?.other, icon: Wallet },
  ];

  return (
    <div className="min-h-screen bg-[#080d19] text-white">
      <nav className="border-b border-white/10 bg-[#0b1322]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div
            onClick={() => navigate("/dashboard")}
            className="flex cursor-pointer items-center gap-3"
          >
            <div className="rounded-xl bg-cyan-400 p-2.5 text-[#08111f]">
              <Plane size={23} />
            </div>
            <span className="text-2xl font-extrabold">
              Trip<span className="text-cyan-400">Genie</span>
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-5">
            <span className="hidden text-sm text-gray-400 sm:block">
              Welcome, <span className="font-bold text-white">{userName}</span>
            </span>

            <button
              onClick={() => navigate("/my-trips")}
              className="flex items-center gap-2 rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-3 py-2.5 text-sm font-semibold text-cyan-300 transition hover:bg-cyan-400/20 sm:px-4"
            >
              <Bookmark size={17} />
              My Trips
            </button>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2.5 text-sm text-gray-300 transition hover:border-red-400/40 hover:text-red-400 sm:px-4"
            >
              <LogOut size={17} />
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-6 py-10 md:py-14">
        <div className="mb-10">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm text-cyan-300">
            <Sparkles size={16} />
            Powered by Gemini AI
          </div>

          <h1 className="text-3xl font-black md:text-5xl">
            Where are we going,
            <span className="text-cyan-400"> {userName}?</span>
          </h1>

          <p className="mt-4 max-w-2xl leading-7 text-gray-400">
            Tell us about your dream trip. Gemini AI will create a personalized
            itinerary with places to visit, local food, travel tips and budget estimates.
          </p>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <section className="rounded-3xl border border-white/10 bg-[#111c2e] p-6 md:p-9">
            <div className="mb-8 flex items-center gap-3">
              <div className="rounded-xl bg-cyan-400/10 p-3 text-cyan-300">
                <Compass size={24} />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Plan Your Trip</h2>
                <p className="mt-1 text-sm text-gray-400">
                  Enter your travel preferences
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-300">
                  Where do you want to go?
                </label>
                <div className="relative">
                  <MapPin size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-cyan-400" />
                  <input
                    type="text"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="e.g. Manali, Jaipur, Goa..."
                    required
                    className="w-full rounded-xl border border-white/10 bg-[#080d19] py-4 pl-12 pr-4 text-white outline-none placeholder:text-gray-600 focus:border-cyan-400"
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-300">Number of Days</label>
                  <div className="relative">
                    <CalendarDays size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-cyan-400" />
                    <select
                      value={days}
                      onChange={(e) => setDays(e.target.value)}
                      className="w-full appearance-none rounded-xl border border-white/10 bg-[#080d19] py-4 pl-12 pr-4 text-white outline-none focus:border-cyan-400"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 10, 14].map((day) => (
                        <option key={day} value={day}>{day} {day === 1 ? "Day" : "Days"}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-300">Total Budget (₹)</label>
                  <div className="relative">
                    <Wallet size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-cyan-400" />
                    <input
                      type="number"
                      min="1"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      placeholder="e.g. 15000"
                      required
                      className="w-full rounded-xl border border-white/10 bg-[#080d19] py-4 pl-12 pr-4 text-white outline-none placeholder:text-gray-600 focus:border-cyan-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-300">Number of Travelers</label>
                  <div className="relative">
                    <Users size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-cyan-400" />
                    <select
                      value={travelers}
                      onChange={(e) => setTravelers(e.target.value)}
                      className="w-full appearance-none rounded-xl border border-white/10 bg-[#080d19] py-4 pl-12 pr-4 text-white outline-none focus:border-cyan-400"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((number) => (
                        <option key={number} value={number}>{number} {number === 1 ? "Person" : "People"}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-300">Travel Style</label>
                  <select
                    value={travelStyle}
                    onChange={(e) => setTravelStyle(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#080d19] px-4 py-4 text-white outline-none focus:border-cyan-400"
                  >
                    <option>Adventure</option>
                    <option>Relaxation</option>
                    <option>Family</option>
                    <option>Romantic</option>
                    <option>Budget</option>
                    <option>Luxury</option>
                    <option>Culture & History</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-cyan-400 py-4 font-bold text-[#08111f] transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Sparkles size={20} />
                {loading ? "Gemini is planning your trip..." : "Generate AI Trip"}
                {!loading && <ArrowRight size={19} />}
              </button>

              {loading && (
                <p className="text-center text-sm text-cyan-300">
                  <span className="animate-pulse">Finding places and preparing your personalized itinerary...</span>
                </p>
              )}
            </form>

            {error && (
              <div className="mt-6 rounded-xl border border-red-400/30 bg-red-400/10 p-4 text-sm text-red-300">
                {error}
              </div>
            )}

            {message && savedTrip && (
              <div className="mt-7 rounded-2xl border border-cyan-400/30 bg-cyan-400/10 p-5">
                <div className="flex items-center gap-2 text-cyan-300">
                  <CheckCircle2 size={21} />
                  <h3 className="font-bold">{message}</h3>
                </div>
                <p className="mt-3 text-sm leading-7 text-gray-300">
                  Destination: <strong>{savedTrip.destination}</strong><br />
                  Duration: <strong>{savedTrip.days} days</strong><br />
                  Budget: <strong>{formatCurrency(savedTrip.budget)}</strong><br />
                  Travelers: <strong>{savedTrip.travelers}</strong><br />
                  Travel style: <strong>{savedTrip.travelStyle}</strong>
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-cyan-300 hover:text-white"
                >
                  <RotateCcw size={15} /> Plan another trip
                </button>
              </div>
            )}
          </section>

          <aside className="space-y-6">
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#111c2e]">
              <img
                src="https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=1000"
                alt="Manali mountains"
                className="h-64 w-full object-cover"
              />
              <div className="p-6">
                <div className="flex items-center gap-2 text-sm text-cyan-300">
                  <MapPin size={16} /> DESTINATION INSPIRATION
                </div>
                <h3 className="mt-3 text-2xl font-bold">Dreaming of Manali?</h3>
                <p className="mt-2 text-sm leading-6 text-gray-400">
                  Snow-capped mountains, peaceful valleys and unforgettable adventures await.
                </p>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-[#111c2e] p-6">
              <h3 className="text-lg font-bold">Choose your vibe</h3>
              <div className="mt-5 grid grid-cols-2 gap-3">
                {[
                  { name: "Adventure", icon: Mountain },
                  { name: "Relaxation", icon: Palmtree },
                  { name: "City Trips", icon: Building2 },
                  { name: "Romantic", icon: Heart },
                ].map((item) => {
                  const Icon = item.icon;
                  const selected =
                    travelStyle === item.name ||
                    (item.name === "City Trips" && travelStyle === "Culture & History");

                  return (
                    <button
                      type="button"
                      key={item.name}
                      onClick={() => setTravelStyle(item.name === "City Trips" ? "Culture & History" : item.name)}
                      className={`flex items-center gap-2 rounded-xl border p-3 text-left text-sm transition ${
                        selected
                          ? "border-cyan-400 bg-cyan-400/10 text-cyan-300"
                          : "border-white/10 bg-white/[0.03] text-gray-300 hover:border-cyan-400/40"
                      }`}
                    >
                      <Icon size={18} /> {item.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>

        {savedTrip && (
          <section className="mt-12 space-y-8">
            <div>
              <div className="mb-3 flex items-center gap-2 text-cyan-300">
                <Sparkles size={21} /> YOUR GEMINI AI TRAVEL PLAN
              </div>
              <h2 className="text-3xl font-black md:text-4xl">
                Explore {savedTrip.destination}
              </h2>
              <p className="mt-2 text-gray-400">
                Your personalized {savedTrip.days}-day itinerary
              </p>
            </div>

            {aiDetails?.destinationOverview && (
              <div className="rounded-3xl border border-cyan-400/20 bg-cyan-400/5 p-6 md:p-8">
                <h3 className="mb-3 flex items-center gap-2 text-xl font-bold text-cyan-300">
                  <Map size={21} /> About this destination
                </h3>
                <p className="leading-7 text-gray-300">{aiDetails.destinationOverview}</p>
                {aiDetails.bestTimeToVisit && (
                  <p className="mt-4 flex items-start gap-2 text-sm text-gray-300">
                    <Clock size={18} className="mt-0.5 shrink-0 text-cyan-400" />
                    <span><strong>Best time to visit:</strong> {aiDetails.bestTimeToVisit}</span>
                  </p>
                )}
              </div>
            )}

            <div className="grid gap-5 md:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-[#111c2e] p-5">
                <CalendarDays className="mb-3 text-cyan-400" />
                <p className="text-sm text-gray-400">Duration</p>
                <p className="mt-1 text-2xl font-bold">{savedTrip.days} Days</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#111c2e] p-5">
                <Users className="mb-3 text-cyan-400" />
                <p className="text-sm text-gray-400">Travelers</p>
                <p className="mt-1 text-2xl font-bold">{savedTrip.travelers} People</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#111c2e] p-5">
                <Wallet className="mb-3 text-cyan-400" />
                <p className="text-sm text-gray-400">Your Budget</p>
                <p className="mt-1 text-2xl font-bold">{formatCurrency(savedTrip.budget)}</p>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-[#111c2e] p-6 md:p-8">
              <h3 className="mb-7 text-2xl font-bold">
                <Compass className="mr-2 inline text-cyan-400" /> Day-wise Itinerary
              </h3>

              <div className="space-y-5">
                {savedTrip.itinerary?.map((day) => (
                  <div key={day.day} className="rounded-2xl border border-white/10 bg-[#080d19] p-5 md:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="text-sm font-semibold text-cyan-400">DAY {day.day}</span>
                        <h4 className="mt-1 text-xl font-bold">{day.title}</h4>
                      </div>
                      <span className="rounded-full bg-cyan-400/10 px-4 py-2 text-sm font-bold text-cyan-300">
                        {formatCurrency(day.estimatedCost)}
                      </span>
                    </div>
                    <div className="mt-5 space-y-3">
                      {day.activities?.map((activity, index) => (
                        <div key={index} className="flex items-start gap-3 text-sm leading-6 text-gray-300">
                          <CheckCircle2 size={18} className="mt-1 shrink-0 text-cyan-400" />
                          <span>{activity}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {aiDetails?.localFood && aiDetails.localFood.length > 0 && (
              <div className="rounded-3xl border border-white/10 bg-[#111c2e] p-6 md:p-8">
                <h3 className="mb-5 flex items-center gap-2 text-2xl font-bold">
                  <Utensils className="text-cyan-400" /> Local Food to Try
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {aiDetails.localFood.map((food, index) => (
                    <div key={index} className="rounded-xl border border-white/10 bg-[#080d19] p-4 text-gray-300">
                      {food}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {aiDetails?.travelTips && aiDetails.travelTips.length > 0 && (
              <div className="rounded-3xl border border-white/10 bg-[#111c2e] p-6 md:p-8">
                <h3 className="mb-5 flex items-center gap-2 text-2xl font-bold">
                  <Lightbulb className="text-cyan-400" /> Travel Tips
                </h3>
                <div className="space-y-3">
                  {aiDetails.travelTips.map((tip, index) => (
                    <div key={index} className="flex items-start gap-3 text-sm leading-6 text-gray-300">
                      <CheckCircle2 size={18} className="mt-1 shrink-0 text-cyan-400" />
                      <span>{tip}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-3xl border border-white/10 bg-[#111c2e] p-6 md:p-8">
              <h3 className="mb-6 text-2xl font-bold">
                <Wallet className="mr-2 inline text-cyan-400" /> Budget Breakdown
              </h3>
              <div className="space-y-5">
                {budgetItems.map((item) => {
                  const Icon = item.icon;
                  const amount = Number(item.value || 0);
                  const percentage = savedTrip.budget > 0
                    ? (amount / savedTrip.budget) * 100
                    : 0;

                  return (
                    <div key={item.name}>
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <span className="flex items-center gap-2 text-sm text-gray-300">
                          <Icon size={18} className="text-cyan-400" /> {item.name}
                        </span>
                        <strong className="text-sm">{formatCurrency(amount)}</strong>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-cyan-400"
                          style={{ width: `${Math.min(percentage, 100)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-5">
                <span className="font-bold">Total Estimated Budget</span>
                <span className="text-2xl font-black text-cyan-400">
                  {formatCurrency(savedTrip.budgetBreakdown?.total)}
                </span>
              </div>
              <p className="mt-3 text-xs leading-5 text-gray-500">
                AI-generated budget estimates are indicative only. Actual hotel,
                transport, food and activity prices may vary. Verify prices before booking.
              </p>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-2 rounded-xl border border-cyan-400/30 px-5 py-3 font-semibold text-cyan-300 transition hover:bg-cyan-400/10"
            >
              <RotateCcw size={17} /> Plan another trip
            </button>
          </section>
        )}
      </main>
    </div>
  );
}
