"use client";

import { useEffect, useState } from "react";
import AsteroidCard from "../../components/AsteroidCard";

interface Asteroid {
  id: string;
  name: string;
  estimated_diameter: {
    kilometers: { estimated_diameter_max: number };
  };
  is_potentially_hazardous_asteroid: boolean;
  close_approach_data: {
    close_approach_date: string;
    relative_velocity: { kilometers_per_hour: string };
  }[];
}

export default function Home() {
  const [asteroids, setAsteroids] = useState<Asteroid[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sortBy, setSortBy] = useState("date");

  const fetchAsteroids = async (start?: string, end?: string) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (start) params.append("start_date", start);
      if (end) params.append("end_date", end);

      const res = await fetch(`/api/asteroids?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch asteroid data");

      const data = await res.json();

      const dates = Object.keys(data.near_earth_objects);
      const allAsteroids: Asteroid[] = dates.flatMap(
        (d) => data.near_earth_objects[d]
      );

      // Apply sorting
      let sorted = [...allAsteroids];
      if (sortBy === "size") {
        sorted.sort(
          (a, b) =>
            b.estimated_diameter.kilometers.estimated_diameter_max -
            a.estimated_diameter.kilometers.estimated_diameter_max
        );
      } else if (sortBy === "velocity") {
        sorted.sort(
          (a, b) =>
            parseFloat(b.close_approach_data[0].relative_velocity.kilometers_per_hour) -
            parseFloat(a.close_approach_data[0].relative_velocity.kilometers_per_hour)
        );
      } else if (sortBy === "hazardous") {
        sorted = sorted.filter((a) => a.is_potentially_hazardous_asteroid);
      }
      // default "date" just keeps original order

      setAsteroids(sorted);
    } catch (err) {
      console.error("Error fetching asteroids", err);
      setError("Could not load asteroid data.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (startDate && endDate) {
      fetchAsteroids(startDate, endDate);
    }
  };

  useEffect(() => {
    // load today's data initially
    fetchAsteroids();
  }, [sortBy]);

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-3xl font-bold text-center mb-6">
        🚀 NASA Asteroid Tracker
      </h1>

      {/* Filter Form */}
      <form
        onSubmit={handleSearch}
        className="flex flex-col md:flex-row items-center gap-4 mb-6 justify-center"
      >
        <div className="flex items-center gap-3">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="border rounded-lg px-3 py-2"
          />
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="border rounded-lg px-3 py-2"
          />
          <button
            type="button"
            onClick={() => {
              const today = new Date().toISOString().slice(0, 10);
              setStartDate(today);
              setEndDate(today);
              fetchAsteroids(today, today);
            }}
            className="bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700"
          >
            Today
          </button>
        </div>

        <button
          type="submit"
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
        >
          Search
        </button>
      </form>

      {/* Sort Dropdown */}
      <div className="flex justify-center mb-6">
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="border px-2 py-1 rounded-lg"
        >
          <option value="date">Date</option>
          <option value="size">Size</option>
          <option value="velocity">Velocity</option>
          <option value="hazardous">Hazardous only</option>
        </select>
      </div>

      {/* Status messages */}
{/* Status + Data Rendering */}
{loading ? (
  <p className="text-gray-500 text-center">Fetching asteroid data...</p>
) : error ? (
  <p className="text-red-600 text-center">{error}</p>
) : asteroids.length === 0 ? (
  <p className="text-gray-500 text-center">No asteroid data available.</p>
) : (
  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
    {asteroids.map((a) => (
      <div key={a.id}>
        <AsteroidCard
          name={a.name}
          diameter={a.estimated_diameter.kilometers.estimated_diameter_max}
          hazardous={a.is_potentially_hazardous_asteroid}
          closeApproachDate={a.close_approach_data[0].close_approach_date}
          velocity={a.close_approach_data[0].relative_velocity.kilometers_per_hour}

        />
        <a
          href={`https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${a.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 text-md mt-2 inline-block hover:text-blue-800"
        >
          View Details →
        </a>
      </div>
    ))}
  </div>
)}

    </main>
  );
}
