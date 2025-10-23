import { NextResponse } from "next/server";

async function fetchAsteroidImage(name: string) {
  const searchUrl = `https://images-api.nasa.gov/search?q=${encodeURIComponent(
    name
  )}&media_type=image`;

  try {
    const res = await fetch(searchUrl);
    const data = await res.json();

    if (data.collection.items.length > 0) {
      return data.collection.items[0].links[0].href; // first image
    }
  } catch (e) {
    console.error("Image fetch error:", e);
  }

  // fallback image if not found
  return "https://www.nasa.gov/sites/default/files/thumbnails/image/pia23792-16.jpg";
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const start = searchParams.get("start_date");
  const end = searchParams.get("end_date");

  const apiKey = process.env.NASA_API_KEY || "DEMO_KEY";
  const today = new Date().toISOString().split("T")[0];

  const startDate = start || today;
  const endDate = end || today;

  const url = `https://api.nasa.gov/neo/rest/v1/feed?start_date=${startDate}&end_date=${endDate}&api_key=${apiKey}`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to fetch NASA data");
    const data = await res.json();

    // Enhance with images
    const dates = Object.keys(data.near_earth_objects);
    for (const d of dates) {
      for (const asteroid of data.near_earth_objects[d]) {
        asteroid.image = await fetchAsteroidImage(asteroid.name);
      }
    }

    return NextResponse.json(data);
  } catch (error: unknown) {
    const err = error as Error;
    console.error("Error in /api/asteroids:", err.message);
    return NextResponse.json(
      { error: "Failed to fetch asteroid data" },
      { status: 500 }
    );
  }
}
