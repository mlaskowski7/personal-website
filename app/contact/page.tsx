import type { Metadata } from "next";
import { CopyEmailButton } from "@/components/CopyEmailButton";
import { FileView } from "@/components/editor/FileView";
import { LineNumbers } from "@/components/editor/LineNumbers";
import { ContactFields } from "@/components/files/ContactFields";
import { emailAddress, resumePath } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Contact",
  description: "Email, GitHub, LinkedIn and resume.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <FileView path="/contact">
      <div className="page">
        <LineNumbers />
        <h1 className="heading">Contact</h1>
        <p className="mb-7 mt-3.5 sm:mt-0 max-w-[40rem]">Email is the best way to reach me about a role, a project or a question.</p>
        <ContactFields />
        <div className="mt-7 flex flex-wrap gap-3">
          <a href={`mailto:${emailAddress}`} className="button button-primary">Write an email</a>
          <CopyEmailButton />
          <a href={resumePath} target="_blank" rel="noreferrer" className="button button-secondary">Open resume</a>
        </div>
      </div>
    </FileView>
  );
}
