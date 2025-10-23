"use client";

import React from "react";

interface AsteroidProps {
  name: string;
  diameter: number;
  hazardous: boolean;
  closeApproachDate: string;
  velocity: string;
}

const AsteroidCard: React.FC<AsteroidProps> = ({
  name,
  diameter,
  hazardous,
  closeApproachDate,
  velocity,
}) => {
  return (
    <div className="bg-blue-100 hover:bg-indigo-200 shadow-md rounded-xl p-4 border hover:shadow-lg transition">
      <h2 className="text-lg font-bold">{name}</h2>
      <p>Diameter: {diameter.toFixed(2)} km</p>
      <p>Velocity: {velocity} km/h</p>
      <p>Close Approach: {closeApproachDate}</p>
      <p
        className={`font-semibold ${
          hazardous ? "text-red-600" : "text-green-600"
        }`}
      >
        {hazardous ? "⚠️ Hazardous" : "✅ Safe"}
      </p>
    </div>
  );
};

export default AsteroidCard;
