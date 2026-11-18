import { notFound, redirect } from "next/navigation";
import { getDefaultYear } from "@/lib/graphql/queries/labs";

export const instant = false;

export default async function Home() {
  const year = await getDefaultYear();
  if (!year) notFound();
  redirect(`/${year}`);
}
