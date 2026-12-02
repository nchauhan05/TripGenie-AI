
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { jsPDF } from "jspdf";
import {
  ArrowLeft,
  MapPin,
  CalendarDays,
  Wallet,
  Users,
  Trash2,
  Eye,
  Plane,
  Sparkles,
  LoaderCircle,
  X,
  Download,
} from "lucide-react";

const API_URL = "https://tripgenie-ai-vq7k.onrender.com/api/trips";

interface Trip {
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
  createdAt: string;
}

export default function MyTrips() {
  const navigate = useNavigate();

  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [deletingId, setDeletingId] = useState("");

  const fetchTrips = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("glamora_token");

      const response = await axios.get(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTrips(response.data.trips || []);
    } catch (err) {
      console.error("Fetch trips error:", err);
      setError("Unable to load your trips. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrips();
  }, []);

  const deleteTrip = async (tripId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this trip?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(tripId);

      const token = localStorage.getItem("glamora_token");

      await axios.delete(`${API_URL}/${tripId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTrips((previous) =>
        previous.filter((trip) => trip._id !== tripId)
      );

      if (selectedTrip?._id === tripId) {
        setSelectedTrip(null);
      }
    } catch (err) {
      console.error("Delete trip error:", err);
      alert("Unable to delete trip. Please try again.");
    } finally {
      setDeletingId("");
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // DOWNLOAD PDF
  const downloadPDF = (trip: Trip) => {
    try {
      const doc = new jsPDF();

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      const margin = 18;
      const contentWidth = pageWidth - margin * 2;
      let y = 20;

      const addPageIfNeeded = (requiredSpace: number) => {
        if (y + requiredSpace > pageHeight - 18) {
          doc.addPage();
          y = 20;
        }
      };

      const addWrappedText = (
        text: string,
        fontSize: number,
        spacing = 6
      ) => {
        doc.setFontSize(fontSize);

        const lines = doc.splitTextToSize(
          String(text),
          contentWidth
        );

        addPageIfNeeded(lines.length * spacing + 2);

        doc.text(lines, margin, y);
        y += lines.length * spacing;
      };

      // HEADER
      doc.setFillColor(8, 13, 28);
      doc.rect(0, 0, pageWidth, 45, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(23);
      doc.text("TripGenie AI", margin, 19);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text("YOUR PERSONAL TRAVEL ITINERARY", margin, 29);

      doc.setTextColor(20, 30, 50);
      y = 57;

      // DESTINATION
      doc.setFont("helvetica", "bold");
      addWrappedText(trip.destination, 19, 9);

      doc.setFont("helvetica", "normal");
      doc.setTextColor(90, 100, 115);

      addWrappedText(
        `${trip.days} Days | ${trip.travelers} Travelers | ${trip.travelStyle} Trip`,
        10,
        7
      );

      addWrappedText(
        `Total Budget: Rs. ${trip.budget.toLocaleString("en-IN")}`,
        11,
        8
      );

      addWrappedText(
        `Saved on: ${formatDate(trip.createdAt)}`,
        10,
        7
      );

      y += 8;

      // ITINERARY
      doc.setTextColor(0, 120, 160);
      doc.setFont("helvetica", "bold");
      addWrappedText("YOUR DAY-WISE ITINERARY", 14, 9);

      y += 3;

      (trip.itinerary || []).forEach((day) => {
        addPageIfNeeded(25);

        doc.setTextColor(20, 45, 75);
        doc.setFont("helvetica", "bold");

        addWrappedText(
          `Day ${day.day}: ${day.title}`,
          12,
          7
        );

        doc.setTextColor(70, 80, 95);
        doc.setFont("helvetica", "normal");

        addWrappedText(
          `Estimated Cost: Rs. ${(day.estimatedCost || 0).toLocaleString("en-IN")}`,
          9,
          6
        );

        (day.activities || []).forEach((activity) => {
          addWrappedText(`- ${activity}`, 10, 6);
        });

        y += 5;
      });

      // BUDGET BREAKDOWN
      if (trip.budgetBreakdown) {
        addPageIfNeeded(35);

        y += 5;

        doc.setTextColor(0, 120, 160);
        doc.setFont("helvetica", "bold");

        addWrappedText("BUDGET BREAKDOWN", 14, 9);

        const budget = trip.budgetBreakdown;

        const categories = [
          ["Accommodation", budget.accommodation],
          ["Food", budget.food],
          ["Transport", budget.transport],
          ["Activities", budget.activities],
          ["Other", budget.other],
        ] as [string, number][];

        categories.forEach(([category, amount]) => {
          doc.setTextColor(70, 80, 95);
          doc.setFont("helvetica", "normal");

          addWrappedText(
            `${category}: Rs. ${Number(amount || 0).toLocaleString("en-IN")}`,
            10,
            7
          );
        });

        y += 3;

        doc.setTextColor(0, 120, 160);
        doc.setFont("helvetica", "bold");

        addWrappedText(
          `Total Estimated Cost: Rs. ${(budget.total || 0).toLocaleString("en-IN")}`,
          12,
          8
        );
      }

      // FOOTER
      const totalPages = doc.getNumberOfPages();

      for (let page = 1; page <= totalPages; page++) {
        doc.setPage(page);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(130, 130, 130);

        doc.text(
          "Generated by TripGenie AI",
          margin,
          pageHeight - 10
        );

        doc.text(
          `Page ${page} of ${totalPages}`,
          pageWidth - margin,
          pageHeight - 10,
          { align: "right" }
        );
      }

      const safeDestination = trip.destination
        .replace(/[^a-z0-9]/gi, "-")
        .replace(/-+/g, "-");

      doc.save(`TripGenie-${safeDestination}-Itinerary.pdf`);
    } catch (err) {
      console.error("PDF download error:", err);
      alert("Unable to generate PDF. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-[#080d1c] text-white">
      <header className="border-b border-white/10 bg-[#0b1224]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 text-sm text-gray-300 transition hover:text-cyan-400"
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </button>

          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-cyan-400/10 p-2 text-cyan-400">
              <Plane size={20} />
            </div>
            <span className="text-xl font-bold">
              TripGenie <span className="text-cyan-400">AI</span>
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-12">
        <div className="mb-10">
          <div className="mb-3 flex items-center gap-2 text-sm font-medium text-cyan-400">
            <Sparkles size={16} />
            YOUR TRAVEL COLLECTION
          </div>

          <h1 className="text-3xl font-bold md:text-4xl">
            My <span className="text-cyan-400">Trips</span>
          </h1>

          <p className="mt-3 text-gray-400">
            All your saved travel plans, together in one place.
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-gray-400">
            <LoaderCircle
              size={36}
              className="mb-4 animate-spin text-cyan-400"
            />
            Loading your trips...
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-400/20 bg-red-400/5 p-8 text-center">
            <p className="mb-4 text-red-300">{error}</p>
            <button
              onClick={fetchTrips}
              className="rounded-xl bg-cyan-400 px-5 py-2.5 font-semibold text-[#080d1c]"
            >
              Try Again
            </button>
          </div>
        ) : trips.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-[#111a30] px-6 py-16 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-400/10 text-cyan-400">
              <Plane size={32} />
            </div>

            <h2 className="text-2xl font-bold">No trips yet!</h2>

            <p className="mx-auto mt-3 max-w-md text-gray-400">
              You haven't saved any trips. Create your first AI-powered
              travel itinerary and it will appear here.
            </p>

            <button
              onClick={() => navigate("/dashboard")}
              className="mt-7 rounded-xl bg-cyan-400 px-6 py-3 font-semibold text-[#080d1c] transition hover:bg-cyan-300"
            >
              Generate Your First Trip
            </button>
          </div>
        ) : (
          <>
            <p className="mb-6 text-sm text-gray-400">
              {trips.length} saved {trips.length === 1 ? "trip" : "trips"}
            </p>

            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {trips.map((trip) => (
                <div
                  key={trip._id}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-[#111a30] transition hover:-translate-y-1 hover:border-cyan-400/40"
                >
                  <div className="relative flex h-36 items-center justify-center bg-gradient-to-br from-cyan-500/20 via-blue-500/10 to-purple-500/20">
                    <MapPin size={42} className="text-cyan-300" />

                    <span className="absolute right-4 top-4 rounded-full border border-cyan-300/20 bg-[#080d1c]/70 px-3 py-1 text-xs text-cyan-300">
                      {trip.travelStyle}
                    </span>
                  </div>

                  <div className="p-6">
                    <h2 className="text-xl font-bold">
                      {trip.destination}
                    </h2>

                    <p className="mt-2 text-xs text-gray-500">
                      Saved on {formatDate(trip.createdAt)}
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-4">
                      <div className="flex items-center gap-2 text-sm text-gray-300">
                        <CalendarDays size={17} className="text-cyan-400" />
                        {trip.days} Days
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-300">
                        <Users size={17} className="text-cyan-400" />
                        {trip.travelers} Travelers
                      </div>

                      <div className="col-span-2 flex items-center gap-2 text-sm text-gray-300">
                        <Wallet size={17} className="text-cyan-400" />
                        Rs. {trip.budget.toLocaleString("en-IN")} Budget
                      </div>
                    </div>

                    {/* CARD ACTION BUTTONS */}
                    <div className="mt-6 flex flex-col gap-3">
                      <button
                        onClick={() => setSelectedTrip(trip)}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 py-3 text-sm font-semibold text-[#080d1c] transition hover:bg-cyan-300"
                      >
                        <Eye size={17} />
                        View Details
                      </button>

                      <div className="flex gap-3">
                        <button
                          onClick={() => downloadPDF(trip)}
                          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-cyan-400/30 py-3 text-sm font-semibold text-cyan-300 transition hover:bg-cyan-400/10"
                        >
                          <Download size={17} />
                          Download PDF
                        </button>

                        <button
                          onClick={() => deleteTrip(trip._id)}
                          disabled={deletingId === trip._id}
                          className="rounded-xl border border-red-400/20 px-4 text-red-400 transition hover:bg-red-400/10 disabled:opacity-50"
                          title="Delete trip"
                        >
                          {deletingId === trip._id ? (
                            <LoaderCircle size={18} className="animate-spin" />
                          ) : (
                            <Trash2 size={18} />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>

      {/* VIEW DETAILS MODAL */}
      {selectedTrip && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 p-4">
          <div className="mx-auto my-8 max-w-3xl rounded-2xl border border-white/10 bg-[#111a30] p-6 md:p-8">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <p className="mb-2 text-sm text-cyan-400">
                  YOUR TRAVEL ITINERARY
                </p>

                <h2 className="text-2xl font-bold">
                  {selectedTrip.destination}
                </h2>

                <p className="mt-2 text-sm text-gray-400">
                  {selectedTrip.days} days · {selectedTrip.travelers} travelers
                </p>
              </div>

              <button
                onClick={() => setSelectedTrip(null)}
                className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white"
              >
                <X size={22} />
              </button>
            </div>

            <div className="space-y-5">
              {selectedTrip.itinerary?.map((day) => (
                <div
                  key={day.day}
                  className="rounded-xl border border-white/10 bg-[#0b1224] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold text-cyan-300">
                      Day {day.day}: {day.title}
                    </h3>

                    <span className="text-sm text-gray-400">
                      Rs. {day.estimatedCost.toLocaleString("en-IN")}
                    </span>
                  </div>

                  <ul className="mt-4 space-y-2">
                    {day.activities.map((activity, index) => (
                      <li
                        key={index}
                        className="flex gap-2 text-sm text-gray-300"
                      >
                        <span className="text-cyan-400">•</span>
                        {activity}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {selectedTrip.budgetBreakdown && (
              <div className="mt-6 rounded-xl border border-white/10 bg-[#0b1224] p-5">
                <h3 className="mb-4 font-semibold">Budget Breakdown</h3>

                <div className="space-y-3 text-sm">
                  {Object.entries(selectedTrip.budgetBreakdown)
                    .filter(([key]) => key !== "total")
                    .map(([key, value]) => (
                      <div
                        key={key}
                        className="flex justify-between capitalize text-gray-300"
                      >
                        <span>{key}</span>
                        <span>
                          Rs. {value.toLocaleString("en-IN")}
                        </span>
                      </div>
                    ))}

                  <div className="flex justify-between border-t border-white/10 pt-3 font-bold text-cyan-300">
                    <span>Total</span>
                    <span>
                      Rs. {selectedTrip.budgetBreakdown.total.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
