
import mongoose, { Schema, Document } from "mongoose";

export interface ITrip extends Document {
  userId: mongoose.Types.ObjectId;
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
}

const TripSchema = new Schema<ITrip>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    destination: {
      type: String,
      required: true,
      trim: true,
    },

    days: {
      type: Number,
      required: true,
      min: 1,
    },

    budget: {
      type: Number,
      required: true,
      min: 1,
    },

    travelers: {
      type: Number,
      required: true,
      min: 1,
    },

    travelStyle: {
      type: String,
      required: true,
    },

    itinerary: [
      {
        day: {
          type: Number,
          required: true,
        },
        title: {
          type: String,
          required: true,
        },
        activities: {
          type: [String],
          default: [],
        },
        estimatedCost: {
          type: Number,
          default: 0,
        },
      },
    ],

    budgetBreakdown: {
      accommodation: { type: Number, default: 0 },
      food: { type: Number, default: 0 },
      transport: { type: Number, default: 0 },
      activities: { type: Number, default: 0 },
      other: { type: Number, default: 0 },
      total: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<ITrip>("Trip", TripSchema);
