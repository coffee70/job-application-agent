import Link from "next/link";

export function Nav() {
  return (
    <nav className="flex gap-4 border-b px-6 py-4">
      <Link href="/" className="font-medium hover:underline">
        Dashboard
      </Link>
      <Link href="/setup" className="font-medium hover:underline">
        Setup
      </Link>
      <Link href="/apply" className="font-medium hover:underline">
        Apply
      </Link>
      <Link href="/answers" className="font-medium hover:underline">
        Q&A
      </Link>
      <Link href="/applications" className="font-medium hover:underline">
        History
      </Link>
    </nav>
  );
}
