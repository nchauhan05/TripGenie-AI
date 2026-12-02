
import express, { Request, Response } from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import Trip from "../models/Trip";

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is missing in .env file");
}

// AUTHENTICATION MIDDLEWARE
const authenticateUser = (
  req: Request,
  res: Response,
  next: express.NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is required",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, JWT_SECRET!) as {
      userId: string;
    };

    if (!mongoose.Types.ObjectId.isValid(decoded.userId)) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token",
      });
    }

    res.locals.userId = decoded.userId;
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

// FREE RULE-BASED ITINERARY GENERATOR
const generateItinerary = (
  destination: string,
  days: number,
  budget: number,
  travelers: number,
  travelStyle: string
) => {
  const activitiesByStyle: Record<string, string[]> = {
    Adventure: [
      `Explore outdoor adventure activities around ${destination}`,
      "Enjoy a scenic trekking or nature walk",
      "Discover a local adventure attraction",
      "Try an exciting outdoor experience",
    ],
    Relaxation: [
      `Explore peaceful places in ${destination}`,
      "Enjoy a relaxing nature walk",
      "Spend time at a scenic viewpoint",
      "Discover a peaceful local attraction",
    ],
    Family: [
      `Visit a popular family-friendly attraction in ${destination}`,
      "Explore a local park or garden",
      "Enjoy family-friendly sightseeing",
      "Discover local food and shopping areas",
    ],
    Romantic: [
      `Explore a scenic location in ${destination}`,
      "Enjoy a beautiful sunset viewpoint",
      "Discover a romantic local cafe",
      "Take a relaxing evening walk",
    ],
    Budget: [
      `Explore popular affordable attractions in ${destination}`,
      "Visit a local market",
      "Discover budget-friendly local food",
      "Enjoy free sightseeing spots",
    ],
    Luxury: [
      `Explore premium experiences in ${destination}`,
      "Enjoy a fine dining experience",
      "Visit an exclusive sightseeing attraction",
      "Spend time at a premium leisure destination",
    ],
    "Culture & History": [
      `Explore historical landmarks in ${destination}`,
      "Visit a museum or cultural attraction",
      "Discover local traditions and heritage",
      "Explore traditional markets and local food",
    ],
  };

  const activities =
    activitiesByStyle[travelStyle] || activitiesByStyle.Budget;

  const costPerDay = budget / days;

  const itinerary = Array.from({ length: days }, (_, index) => {
    const dayActivities = [
      activities[index % activities.length],
      activities[(index + 1) % activities.length],
      `Enjoy local cuisine and explore the surroundings of ${destination}`,
    ];

    return {
      day: index + 1,
      title: `Explore ${destination} - Day ${index + 1}`,
      activities: dayActivities,
      estimatedCost: Math.round(costPerDay),
    };
  });

  const budgetBreakdown = {
    accommodation: Math.round(budget * 0.35),
    food: Math.round(budget * 0.25),
    transport: Math.round(budget * 0.2),
    activities: Math.round(budget * 0.15),
    other: Math.round(budget * 0.05),
    total: budget,
  };

  return {
    itinerary,
    budgetBreakdown,
  };
};

// CREATE TRIP WITH GENERATED ITINERARY
router.post("/", authenticateUser, async (req: Request, res: Response) => {
  try {
    const {
      destination,
      days,
      budget,
      travelers,
      travelStyle,
    } = req.body;

    if (
      !destination ||
      !days ||
      !budget ||
      !travelers ||
      !travelStyle
    ) {
      return res.status(400).json({
        success: false,
        message: "All trip details are required",
      });
    }

    const numberOfDays = Number(days);
    const totalBudget = Number(budget);
    const numberOfTravelers = Number(travelers);

    if (
      !Number.isInteger(numberOfDays) ||
      !Number.isInteger(numberOfTravelers) ||
      !Number.isFinite(totalBudget) ||
      numberOfDays < 1 ||
      numberOfDays > 30 ||
      totalBudget < 1 ||
      numberOfTravelers < 1 ||
      numberOfTravelers > 50
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid trip details",
      });
    }

    const generated = generateItinerary(
      destination.trim(),
      numberOfDays,
      totalBudget,
      numberOfTravelers,
      travelStyle
    );

    const trip = await Trip.create({
      userId: res.locals.userId,
      destination: destination.trim(),
      days: numberOfDays,
      budget: totalBudget,
      travelers: numberOfTravelers,
      travelStyle,
      itinerary: generated.itinerary,
      budgetBreakdown: generated.budgetBreakdown,
    });

    return res.status(201).json({
      success: true,
      message: "Trip and itinerary generated successfully!",
      trip,
    });
  } catch (error) {
    console.error("Generate trip error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to generate trip itinerary",
    });
  }
});

// GET ALL USER TRIPS
router.get("/", authenticateUser, async (req: Request, res: Response) => {
  try {
    const trips = await Trip.find({
      userId: res.locals.userId,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: trips.length,
      trips,
    });
  } catch (error) {
    console.error("Fetch trips error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch trips",
    });
  }
});

// DELETE A TRIP
router.delete(
  "/:id",
  authenticateUser,
  async (req: Request, res: Response) => {
    try {
      const tripId = Array.isArray(req.params.id)
        ? req.params.id[0]
        : req.params.id;

      if (!tripId || !mongoose.Types.ObjectId.isValid(tripId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid trip ID",
        });
      }

      const trip = await Trip.findOneAndDelete({
        _id: tripId,
        userId: res.locals.userId,
      });

      if (!trip) {
        return res.status(404).json({
          success: false,
          message: "Trip not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Trip deleted successfully",
      });
    } catch (error) {
      console.error("Delete trip error:", error);

      return res.status(500).json({
        success: false,
        message: "Unable to delete trip",
      });
    }
  }
);

export default router;
