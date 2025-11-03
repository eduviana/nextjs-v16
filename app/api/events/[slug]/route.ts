import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { Event, type IEvent } from "@/database";

// Define the route params type
type RouteParams = {
  params: Promise<{ slug: string }>;
};

export async function GET(
  req: NextRequest,
  { params }: RouteParams
): Promise<NextResponse> {
  try {
    //connect to database
    await connectDB();

    //await and extract slug from params
    const { slug } = await params;

    //validate slug parameter
    if (!slug || typeof slug !== "string" || slug.trim() === "") {
      return NextResponse.json(
        { message: "Invalid or missing slug parameter" },
        { status: 400 }
      );
    }

    //sanitize slug (remove any potential malicious input)
    const sanitizedSlug = slug.trim().toLowerCase();

    //query event by slug
    const event = await Event.findOne({
      slug: sanitizedSlug,
    }).lean<IEvent>();

    
    //handle event not found
    if (!event) {
      return NextResponse.json(
        { message: `Event with slug '${sanitizedSlug}' not found` }, // Typo: "Eent" → "Event"
        { status: 404 }
      );
    }

    //return successful response with event data
    return NextResponse.json(
      { message: "Event fetched successfully", event },
      { status: 200 }
    );
  } catch (error) {
    //log error for debugging (only in development)
    if (process.env.NODE_ENV === "development") {
      console.error("Error fetching event by slug:", error);
    }

    //handle specific error types
    if (error instanceof Error) {
      //handle database connection errors
      if (error.message.includes("MONGODB_URI")) {
        return NextResponse.json(
          { message: "Database configuration error" },
          { status: 500 }
        );
      }

      //return generic error with error message
      return NextResponse.json(
        { message: "Failed to fetch event", error: error.message },
        { status: 500 }
      );
    }

    //handle unknown errors
    return NextResponse.json(
      { message: "An unexpected error occurred" }, // Typo: "ocurred" → "occurred"
      { status: 500 }
    );
  }
}
