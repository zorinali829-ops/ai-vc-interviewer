import React from "react";
import { DimensionScore } from "../types";

interface RadarChartProps {
  dimensions: DimensionScore[];
}

export const RadarChart: React.FC<RadarChartProps> = ({ dimensions }) => {
  const size = 320;
  const cx = size / 2;
  const cy = size / 2;
  const r = 100; // max radius for score of 100

  const totalPoints = dimensions.length;

  // Compute coordinates for a given score/value at a index
  const getCoordinates = (index: number, scoreValue: number) => {
    // Offset by -Math.PI / 2 to make the first dimension point straight up
    const angle = (index * 2 * Math.PI) / totalPoints - Math.PI / 2;
    const distance = (scoreValue / 100) * r;
    const x = cx + distance * Math.cos(angle);
    const y = cy + distance * Math.sin(angle);
    return { x, y };
  };

  // Grid levels (e.g., 20, 40, 60, 80, 100)
  const gridLevels = [25, 50, 75, 100];

  // Radar web path calculation
  const getGridPath = (level: number) => {
    const coords = Array.from({ length: totalPoints }).map((_, i) =>
      getCoordinates(i, level)
    );
    return coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x} ${c.y}`).join(" ") + " Z";
  };

  // Polygon for actual scores
  const scorePath =
    dimensions
      .map((dim, i) => {
        const { x, y } = getCoordinates(i, dim.score);
        return `${i === 0 ? "M" : "L"} ${x} ${y}`;
      })
      .join(" ") + " Z";

  return (
    <div className="flex flex-col items-center justify-center p-4 bg-zinc-950 border border-zinc-800 backdrop-blur-md">
      <svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${size} ${size}`}
        className="max-w-[280px] sm:max-w-xs drop-shadow-[0_0_15px_rgba(239,68,68,0.1)]"
      >
        {/* Draw concentric helper grids */}
        {gridLevels.map((level, idx) => (
          <path
            key={level}
            d={getGridPath(level)}
            fill="none"
            stroke="rgba(113, 113, 122, 0.2)"
            strokeWidth="1"
            strokeDasharray={idx === gridLevels.length - 1 ? "" : "3,3"}
          />
        ))}

        {/* Level indicators */}
        {gridLevels.map((level) => {
          const { x, y } = getCoordinates(0, level);
          return (
            <text
              key={level}
              x={x + 4}
              y={y + 10}
              className="fill-zinc-500 text-[9px] font-mono select-none"
            >
              {level}
            </text>
          );
        })}

        {/* Draw axes spokes */}
        {dimensions.map((_, i) => {
          const outer = getCoordinates(i, 100);
          return (
            <line
              key={i}
              x1={cx}
              y1={cy}
              x2={outer.x}
              y2={outer.y}
              stroke="rgba(113, 113, 122, 0.25)"
              strokeWidth="1"
            />
          );
        })}

        {/* Filled Data Area */}
        <path
          d={scorePath}
          fill="rgba(239, 68, 68, 0.2)"
          stroke="#dc2626"
          strokeWidth="2.5"
          className="transition-all duration-700 ease-out"
        />

        {/* Data points */}
        {dimensions.map((dim, i) => {
          const { x, y } = getCoordinates(i, dim.score);
          return (
            <g key={dim.id} className="group cursor-help">
              <circle
                cx={x}
                cy={y}
                r="4.5"
                className="fill-red-650 stroke-zinc-950 stroke-2 transition-all duration-300 hover:scale-150 hover:fill-red-500"
              />
              <title>{dim.name}: {dim.score}分</title>
            </g>
          );
        })}

        {/* Axis Labels */}
        {dimensions.map((dim, i) => {
          const outer = getCoordinates(i, 115);
          // Adjust labels alignment based on position
          let textAnchor = "middle";
          if (outer.x > cx + 15) textAnchor = "start";
          if (outer.x < cx - 15) textAnchor = "end";

          // Slight vertical adjustments
          let dy = "0.35em";
          if (outer.y < cy - 20) dy = "-0.2em";
          if (outer.y > cy + 20) dy = "0.8em";

          return (
            <text
              key={dim.id}
              x={outer.x}
              y={outer.y}
              dy={dy}
              textAnchor={textAnchor}
              className="fill-zinc-300 text-[10px] font-black font-sans tracking-tight uppercase select-none"
            >
              {dim.name}
              <tspan className="fill-red-500 font-black font-mono ml-0.5">
                {" "}{dim.score}
              </tspan>
            </text>
          );
        })}
      </svg>
    </div>
  );
};
