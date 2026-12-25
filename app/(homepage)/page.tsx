import { Hero } from "@/components/hero/Hero";
import { Certificates } from "@/components/sections/Certificates";
import { Contact } from "@/components/sections/Contact";
import { Experience } from "@/components/sections/Experience";
import { OutsideWork } from "@/components/sections/OutsideWork";
import { Projects } from "@/components/sections/Projects";
import { Skills } from "@/components/sections/Skills";
import { about, emailAddress, siteUrl, socials } from "@/lib/constants";

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: about.name,
  jobTitle: "Software Engineer",
  worksFor: { "@type": "Organization", name: "Snowflake" },
  address: { "@type": "PostalAddress", addressLocality: "Warsaw", addressCountry: "PL" },
  email: emailAddress,
  url: siteUrl,
  sameAs: socials.filter(({ link }) => link.startsWith("https")).map(({ link }) => link),
};

export const revalidate = 86400;

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }} />
      <main id="main">
        <Hero />
        <Experience />
        <Skills />
        <Projects />
        <Certificates />
        <OutsideWork />
      </main>
      <Contact />
    </>
  );
}
