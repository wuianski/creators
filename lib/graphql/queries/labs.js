import { cacheLife, cacheTag } from "next/cache";
import { graphqlRequest } from "@/lib/graphql/client";

const YEAR_PATTERN = /^(\d{4}) CREATORS$/;

const CREATORS_LABS_QUERY = /* GraphQL */ `
  query CreatorsLabs {
    labs {
      id
      name
      projects {
        id
      }
    }
  }
`;

/**
 * CREATORS years, newest first. `projectCount` from the API is unreliable,
 * so `hasProjects` comes from the actual project list.
 *
 * @returns {Promise<Array<{ year: string, labId: string, name: string, hasProjects: boolean }>>}
 */
export async function getYears() {
  "use cache";
  cacheLife("hours");
  cacheTag("cms", "labs");

  /** @type {import("@/lib/graphql/__generated__/types").CreatorsLabsQuery} */
  const data = await graphqlRequest(CREATORS_LABS_QUERY);

  return (data.labs ?? [])
    .filter(Boolean)
    .map((lab) => {
      const year = lab.name?.trim().match(YEAR_PATTERN)?.[1];
      return year
        ? {
            year,
            labId: lab.id,
            name: lab.name.trim(),
            hasProjects: (lab.projects ?? []).length > 0,
          }
        : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.year.localeCompare(a.year));
}

/** Newest year that has projects (the demo year). */
export async function getDefaultYear() {
  const years = await getYears();
  return (years.find((y) => y.hasProjects) ?? years[0])?.year ?? null;
}

export async function getYear(year) {
  if (!/^\d{4}$/.test(year ?? "")) return null;
  const years = await getYears();
  return years.find((y) => y.year === year) ?? null;
}

/**
 * Menu year grid as in the design (newest → oldest). Years without a lab or projects
 * are listed but disabled. Defaults to 2027–2021 to match the Figma menu.
 */
export async function getMenuYears(from = 2021, to = 2027) {
  const years = await getYears();
  const byYear = new Map(years.map((y) => [y.year, y]));
  const list = [];
  for (let y = to; y >= from; y -= 1) {
    const key = String(y);
    list.push(byYear.get(key) ?? { year: key, labId: null, name: `${key} CREATORS`, hasProjects: false });
  }
  return list;
}
