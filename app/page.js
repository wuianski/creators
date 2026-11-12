import { Suspense } from "react";
import { connection } from "next/server";
import { getActiveLabs } from "@/lib/graphql/queries/labs";

// Temporary API smoke test; replace once real pages exist.
async function ActiveLabs() {
  await connection();

  let labs;
  try {
    labs = await getActiveLabs();
  } catch (error) {
    console.error("Failed to fetch active labs:", error);
    return (
      <p className="text-red-600">
        GraphQL API not reachable: {error.message}
      </p>
    );
  }

  if (labs.length === 0) {
    return <p className="text-zinc-600">No active labs returned.</p>;
  }

  return (
    <ul className="list-disc pl-5">
      {labs.map((lab) => (
        <li key={lab.id}>
          {lab.name}
          {lab.nameZhTw ? ` / ${lab.nameZhTw}` : null}
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 py-16">
      <h1 className="text-3xl font-semibold">C-LAB CREATORS</h1>
      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-medium">Active labs (API smoke test)</h2>
        <Suspense fallback={<p className="text-zinc-500">Loading labs…</p>}>
          <ActiveLabs />
        </Suspense>
      </section>
    </main>
  );
}
