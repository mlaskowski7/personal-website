import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="on-pool grid min-h-[calc(100svh-4rem)] place-items-center bg-pool px-5 text-center text-on-pool">
      <div>
        <h1 className="heading">Out of bounds</h1>
        <p className="mb-8 mt-4 text-lg">This page does not exist.</p>
        <Link href="/" className="button button-ball">Go to the home page</Link>
      </div>
    </main>
  );
}
