
import express, { Request, Response } from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import Trip from "../models/Trip";

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is missing in .env file");
}

// Authentication middleware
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
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

// CREATE TRIP
router.post("/", authenticateUser, async (req: Request, res: Response) => {
  try {
    const {
      destination,
      days,
      budget,
      travelers,
      travelStyle,
      itinerary,
      budgetBreakdown,
    } = req.body;

    if (!destination || !days || !budget || !travelers || !travelStyle) {
      return res.status(400).json({
        success: false,
        message: "All trip details are required",
      });
    }

    if (
      Number(days) < 1 ||
      Number(budget) < 1 ||
      Number(travelers) < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Trip values must be greater than zero",
      });
    }

    const trip = await Trip.create({
      userId: res.locals.userId,
      destination,
      days,
      budget,
      travelers,
      travelStyle,
      itinerary: itinerary || [],
      budgetBreakdown: budgetBreakdown || {},
    });

    return res.status(201).json({
      success: true,
      message: "Trip saved successfully",
      trip,
    });
  } catch (error) {
    console.error("Create trip error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save trip",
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
