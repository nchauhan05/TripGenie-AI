
import express, { Request, Response } from "express";
import jwt from "jsonwebtoken";
import Trip from "../models/Trip";

const router = express.Router();

const apiKey = process.env.GEMINI_API_KEY;
const jwtSecret = process.env.JWT_SECRET;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY is missing in .env");
}

if (!jwtSecret) {
  throw new Error("JWT_SECRET is missing in .env");
}

router.post("/generate", async (req: Request, res: Response) => {
  try {
    // Verify login token
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Please login first.",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, jwtSecret) as jwt.JwtPayload & {
      userId: string;
    };

    const { destination, days, budget, travelers, travelStyle } = req.body;

    if (
      !destination ||
      !Number.isInteger(Number(days)) ||
      Number(days) < 1 ||
      Number(days) > 14 ||
      !Number.isFinite(Number(budget)) ||
      Number(budget) <= 0 ||
      !Number.isInteger(Number(travelers)) ||
      Number(travelers) < 1 ||
      Number(travelers) > 20 ||
      !travelStyle
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid trip details.",
      });
    }

    // Dynamically import Gemini SDK
    const { GoogleGenAI } = await import("@google/genai");
    const ai = new GoogleGenAI({ apiKey });

    const prompt = `
You are TripGenie, a helpful travel planning assistant.

Create a practical travel itinerary using these details:
Destination: ${destination}
Duration: ${days} days
Total budget: INR ${budget}
Number of travelers: ${travelers}
Travel style: ${travelStyle}

Requirements:
- Suggest well-known tourist attractions in this destination.
- Arrange places day by day in a sensible order.
- Give 3 to 5 activities per day.
- Include a short description for each activity.
- Include local food recommendations and useful travel tips.
- Make the estimated expenses fit the total budget as closely as possible.
- Do not invent exact opening hours or guarantee prices.
- If unsure about a place, say so rather than inventing it.
- All costs must be in Indian Rupees.
- Return ONLY valid JSON. No markdown or code fences.

Use exactly this JSON structure:
{
  "destinationOverview": "short overview",
  "bestTimeToVisit": "best time to visit",
  "itinerary": [
    {
      "day": 1,
      "title": "day title",
      "activities": [
        "Morning: Place name - description",
        "Afternoon: Place name - description",
        "Evening: Place name - description"
      ],
      "estimatedCost": 1000
    }
  ],
  "localFood": ["food suggestion 1", "food suggestion 2"],
  "travelTips": ["tip 1", "tip 2"],
  "budgetBreakdown": {
    "accommodation": 0,
    "food": 0,
    "transport": 0,
    "activities": 0,
    "other": 0,
    "total": 0
  }
}

The itinerary must contain exactly ${days} days.
The budget breakdown total must not exceed INR ${budget}.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.7,
      },
    });

    const generatedText = response.text;

    if (!generatedText) {
      throw new Error("Gemini returned an empty response.");
    }

    const aiResult = JSON.parse(generatedText);

    if (
      !Array.isArray(aiResult.itinerary) ||
      !aiResult.budgetBreakdown
    ) {
      throw new Error("Gemini returned an invalid itinerary.");
    }

    // Save trip in MongoDB
    const savedTrip = await Trip.create({
      userId: decoded.userId,
      destination,
      days: Number(days),
      budget: Number(budget),
      travelers: Number(travelers),
      travelStyle,
      itinerary: aiResult.itinerary.map((item: any, index: number) => ({
        day: Number(item.day) || index + 1,
        title: String(item.title || `Day ${index + 1}`),
        activities: Array.isArray(item.activities)
          ? item.activities.map((activity: unknown) => String(activity))
          : [],
        estimatedCost: Number(item.estimatedCost) || 0,
      })),
      budgetBreakdown: {
        accommodation: Number(aiResult.budgetBreakdown.accommodation) || 0,
        food: Number(aiResult.budgetBreakdown.food) || 0,
        transport: Number(aiResult.budgetBreakdown.transport) || 0,
        activities: Number(aiResult.budgetBreakdown.activities) || 0,
        other: Number(aiResult.budgetBreakdown.other) || 0,
        total: Number(aiResult.budgetBreakdown.total) || 0,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Your AI-powered trip has been generated!",
      trip: savedTrip,
      aiDetails: {
        destinationOverview: aiResult.destinationOverview,
        bestTimeToVisit: aiResult.bestTimeToVisit,
        localFood: aiResult.localFood,
        travelTips: aiResult.travelTips,
      },
    });
  } catch (error: any) {
    console.error("Gemini itinerary error:", error);

    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Your session has expired. Please login again.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Could not generate your AI trip. Please try again.",
      error: error.message,
    });
  }
});

export default router;
