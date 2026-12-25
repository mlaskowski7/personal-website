import { about, emailAddress, resumePath } from "@/lib/constants";
import { PoolGame } from "./PoolGame";

export function Hero() {
  const [firstName, lastName] = about.name.split(" ");
  return (
    <section aria-label="Introduction" className="hero on-pool">
      <h1 className="hero-name font-display font-extrabold max-sm:!text-[min(27vw,19svh)]">
        {firstName}{" "}
        <span className="max-sm:block">{lastName}</span>
      </h1>
      <PoolGame>
        <p className="max-w-[24rem] text-xl font-semibold leading-snug sm:text-2xl sm:leading-snug">
          {about.headline} {about.now}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={`mailto:${emailAddress}`} className="button button-ball">
            Email me
          </a>
          <a href={resumePath} target="_blank" rel="noreferrer" className="button border-2 border-on-pool bg-pool text-on-pool hover:bg-on-pool hover:text-pool">
            Open resume
          </a>
        </div>
      </PoolGame>
    </section>
  );
}
