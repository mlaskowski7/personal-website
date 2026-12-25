import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
import { about } from "@/lib/constants";
import { MobileFiles } from "./MobileFiles";
import { SearchButton } from "./SearchButton";

export function TitleBar() {
  return (
    <header className="sticky top-0 z-30 flex h-title items-center gap-2 border-b border-line bg-panel px-2 lg:grid lg:grid-cols-[1fr_minmax(0,28rem)_1fr] lg:pl-5">
      <MobileFiles />
      <Link href="/" className="mr-auto truncate font-bold hover:text-blue">
        {about.name}
      </Link>
      <SearchButton />
      <div className="flex items-center gap-1 lg:justify-self-end">
        <Link href="/contact" className="hidden min-h-9 items-center rounded-md px-3 font-semibold text-blue hover:bg-raised lg:flex">
          Contact
        </Link>
        <ThemeToggle />
      </div>
    </header>
  );
}
