import Link from "next/link";
import { Icon } from "@/components/Icon";
import { LineNumbers } from "@/components/editor/LineNumbers";
import { FlightScene } from "@/components/scene/FlightScene";
import { about, emailAddress, resumePath } from "@/lib/constants";
import { FrontMatter } from "./FrontMatter";

export function Hero() {
  return (
    <section aria-label="Introduction" className="relative isolate overflow-hidden border-b border-line lg:min-h-[36rem]">
      <div className="relative z-10 mx-auto w-full max-w-[64rem] px-5 pb-7 pt-7 sm:pl-20 sm:pr-8 lg:pb-36">
        <LineNumbers />
        <div className="max-w-[34rem]">
          <FrontMatter
            fields={[
              { name: "name", value: about.name },
              { name: "role", value: about.role },
              { name: "location", value: about.location },
            ]}
          />
          <h1 className="heading mt-7 !text-[clamp(1.75rem,1.2rem+2.4vw,2.75rem)] !leading-[3.5rem]">
            Hi, I&apos;m Mateusz <span aria-hidden="true" className="text-blue">/&gt;</span>
          </h1>
          <p className="mt-7 text-lg leading-7">{about.headline}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href={`mailto:${emailAddress}`} className="button button-primary">Email me</a>
            <a href={resumePath} target="_blank" rel="noreferrer" className="button button-secondary">Open resume</a>
          </div>
        </div>
      </div>
      <div className="relative h-64 lg:absolute lg:inset-0 lg:-z-10 lg:h-auto">
        <FlightScene />
        <div aria-hidden="true" className="scene-fade pointer-events-none absolute inset-0 hidden lg:block" />
      </div>
      <Link href="/typing-test" className="button button-secondary absolute bottom-4 left-5 z-20 sm:left-20 lg:left-auto lg:right-20">
        <Icon name="play" className="size-5 fill-current text-green" />
        Play<span className="sr-only"> the typing test</span>
      </Link>
    </section>
  );
}
