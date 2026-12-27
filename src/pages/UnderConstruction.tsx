import { lazy, Suspense } from "react";

// Load three.js separately so the text shows up before the 3D scene is ready.
const ConstructionScene = lazy(
  () => import("@/scenes/construction/ConstructionScene"),
);

export default function UnderConstruction() {
  return (
    <main className="bg-grid-paper flex min-h-svh w-full flex-col items-center justify-center px-6 py-10">
      <div className="flex flex-col items-center text-center">
        <h1 className="text-3xl font-bold text-slate-900 md:text-4xl">
          Hi, I&apos;m Barton!
        </h1>
        <p className="mt-2 text-sm text-slate-600 md:text-base">
          I&apos;m currently rebuilding this site. Come back soon!
        </p>
      </div>

      <div className="mt-2 aspect-video w-full max-w-xl">
        <Suspense fallback={null}>
          <ConstructionScene shadowColor="#1e3a8a" />
        </Suspense>
      </div>
    </main>
  );
}
