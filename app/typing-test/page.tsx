import type { Metadata } from "next";
import { FileView } from "@/components/editor/FileView";
import { TypingTest } from "@/components/typing/TypingTest";

export const metadata: Metadata = {
  title: "Typing test",
  description: "Type Go, Python, Rust and more. The faster you type, the faster the rocket flies.",
  alternates: { canonical: "/typing-test" },
};

export default function TypingTestPage() {
  return (
    <FileView path="/typing-test">
      <TypingTest />
    </FileView>
  );
}
