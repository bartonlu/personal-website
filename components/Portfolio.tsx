import Hero from "@/components/Hero";
import Grid from "@/components/Grid";
import About from "@/components/About";

// The full portfolio home page. Parked while the site is under construction.
// To restore it, render <Portfolio /> from app/page.tsx again.
export default function Portfolio() {
  return (
    <main className="relative bg-black-100 flex justify-center items-center flex-col overflow-hidden mx-auto sm:px-10 px-5">
      <div className="max-w-7xl w-full">
        <Hero />
        {/* <About /> */}
        <Grid />
        <div className="pb-10"></div>
      </div>
    </main>
  );
}
