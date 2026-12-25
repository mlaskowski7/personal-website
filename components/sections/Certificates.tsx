import { certifications } from "@/lib/constants";

export function Certificates() {
  return (
    <section id="certificates" aria-labelledby="certificates-title" className="page py-20 sm:py-28">
      <h2 id="certificates-title" className="heading mb-10">Certificates</h2>
      <ul className="grid gap-x-16 md:grid-cols-2">
        {certifications.map((certificate) => (
          <li key={certificate.name} className="flex items-center gap-4 border-b border-line py-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-full border border-line bg-[white]">
              {/* eslint-disable-next-line @next/next/no-img-element -- small local logos */}
              <img src={certificate.icon} alt="" width={24} height={24} loading="lazy" className="size-6 object-contain" />
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="font-bold leading-snug">{certificate.name}</h3>
              <p className="text-base text-muted">
                {certificate.issuer}, {certificate.year}
              </p>
            </div>
            {certificate.verifyLink && (
              <a
                href={certificate.verifyLink}
                target="_blank"
                rel="noreferrer"
                aria-label={`Verify ${certificate.name}`}
                className="inline-link inline-flex min-h-11 items-center"
              >
                Verify
              </a>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
