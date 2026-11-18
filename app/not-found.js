import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-6 py-24">
      <h1 className="text-3xl font-semibold">404</h1>
      <p>找不到這個頁面。 This page could not be found.</p>
      <Link href="/" className="underline">
        C-LAB CREATORS
      </Link>
    </main>
  );
}
