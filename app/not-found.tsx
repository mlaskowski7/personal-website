import Link from "next/link";
import { SearchButton } from "@/components/editor/SearchButton";
import { TOKEN_STYLES } from "@/components/editor/tokenStyles";
import { siteFiles } from "@/lib/files";

const PAGES = siteFiles.filter(({ path }) => !path.startsWith("/projects/"));

export default function NotFound() {
  return (
    <main id="main" className="page">
      <h1 className="heading">No such file or directory</h1>
      <p className="mb-7 mt-3.5">This page does not exist. Here is what does:</p>
      <ul>
        {PAGES.map(({ path, name, title }) => (
          <li key={path} className="flex gap-4">
            <Link href={path} className="text-action inline-flex min-h-11 w-52 items-center sm:min-h-8">{title}</Link>
            <span className={`self-center ${TOKEN_STYLES.comment}`}>{name}</span>
          </li>
        ))}
      </ul>
      <div className="mt-7 max-w-md">
        <SearchButton />
      </div>
    </main>
  );
}
