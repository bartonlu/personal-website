"use client";

import type { CSSProperties } from "react";
import dynamic from "next/dynamic";

// three.js needs the browser, so skip it during server rendering.
const ConstructionScene = dynamic(() => import("./ConstructionScene"), {
  ssr: false,
});

// White graph paper: fine light-blue lines with a stronger line every 5 squares
const GRID_PAPER: CSSProperties = {
  backgroundColor: "#ffffff",
  backgroundImage: [
    "linear-gradient(rgba(37,99,235,0.18) 1px, transparent 1px)",
    "linear-gradient(90deg, rgba(37,99,235,0.18) 1px, transparent 1px)",
    "linear-gradient(rgba(37,99,235,0.08) 1px, transparent 1px)",
    "linear-gradient(90deg, rgba(37,99,235,0.08) 1px, transparent 1px)",
  ].join(","),
  backgroundSize: "120px 120px, 120px 120px, 24px 24px, 24px 24px",
  backgroundPosition: "-1px -1px",
};

export default function UnderConstruction() {
  return (
    <main
      className="flex min-h-[100svh] w-full flex-col items-center justify-center px-6 py-10"
      style={GRID_PAPER}
    >
      <div className="flex flex-col items-center text-center">
        <h1 className="text-3xl font-bold text-slate-900 md:text-4xl">
          Hi, I&apos;m Barton!
        </h1>
        <p className="mt-2 text-sm text-slate-600 md:text-base">
          I&apos;m currently rebuilding this site. Come back soon!
        </p>
      </div>

      <div className="mt-2 aspect-[16/9] w-full max-w-xl">
        <ConstructionScene shadowColor="#1e3a8a" />
      </div>
    </main>
  );
}
