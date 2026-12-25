import { emailAddress, resumePath, socials } from "@/lib/constants";
import { CopyEmailButton } from "./CopyEmailButton";

export function Contact() {
  const profiles = socials.filter((social) => social.name !== "Email");
  return (
    <footer id="contact" aria-labelledby="contact-title" className="relative overflow-clip bg-ball text-on-ball [&_:focus-visible]:outline-on-ball">
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 600"
        preserveAspectRatio="xMaxYMid slice"
        className="pointer-events-none absolute inset-0 size-full max-lg:hidden"
      >
        <path d="M1200 0H905c95 190 95 410 0 600h295Z" fill="var(--ball-panel)" />
        <path d="M905 0c95 190 95 410 0 600" fill="none" stroke="var(--on-ball)" strokeWidth="7" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 400 120"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 w-full lg:hidden"
      >
        <path d="M0 20c130 60 270 60 400 0v100H0Z" fill="var(--ball-panel)" />
        <path d="M0 20c130 60 270 60 400 0" fill="none" stroke="var(--on-ball)" strokeWidth="6" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="page relative pb-44 pt-20 sm:pt-28 lg:pb-28">
        <h2 id="contact-title" className="heading">Pass me the ball</h2>
        <p className="mt-4 max-w-[30rem] text-lg">
          Write to me about a role, a project or eloelo.ai.
        </p>
        <a
          href={`mailto:${emailAddress}`}
          className="mt-8 block w-fit lg:max-w-[72%] break-words font-display text-[clamp(1.75rem,1rem+3.4vw,3.75rem)] font-bold leading-none underline decoration-[3px] underline-offset-[0.18em]"
        >
          {emailAddress}
        </a>
        <div className="mt-8 flex lg:max-w-[72%] flex-wrap items-center gap-x-6 gap-y-3 font-semibold">
          <CopyEmailButton />
          {profiles.map((profile) => (
            <a key={profile.name} href={profile.link} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4">
              {profile.name}
            </a>
          ))}
          <a href={resumePath} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4">
            Resume (PDF)
          </a>
        </div>
      </div>
    </footer>
  );
}
