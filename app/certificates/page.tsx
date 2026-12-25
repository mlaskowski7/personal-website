import type { Metadata } from "next";
import { BrandIcon } from "@/components/BrandIcon";
import { FileView } from "@/components/editor/FileView";
import { LineNumbers } from "@/components/editor/LineNumbers";
import { certifications } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Certificates",
  description: "AWS, Google Cloud, Terraform, Claude, Azure, .NET and English certificates, with verification links.",
  alternates: { canonical: "/certificates" },
};

export default function CertificatesPage() {
  return (
    <FileView path="/certificates">
      <div className="page">
        <LineNumbers />
        <h1 className="heading">Certificates</h1>
        <ul className="rows mt-7">
          {certifications.map((certificate) => (
            <li key={certificate.name} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4">
              <BrandIcon src={certificate.icon} className="size-10 p-1" />
              <div>
                <h2 className="font-bold">{certificate.name}</h2>
                <p className="text-sm leading-7 text-muted">
                  {certificate.issuer}, {certificate.year}
                </p>
                <p className="max-w-[46rem] text-sm leading-7">{certificate.description}</p>
                {certificate.verifyLink && (
                  <a href={certificate.verifyLink} target="_blank" rel="noreferrer" className="text-action inline-flex min-h-7 items-center text-sm">
                    View certificate<span className="sr-only">, {certificate.name}</span>
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </FileView>
  );
}
