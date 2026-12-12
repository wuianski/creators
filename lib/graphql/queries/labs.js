import { cmsCache } from "@/lib/graphql/cache";
import { graphqlRequest } from "@/lib/graphql/client";
import { youtubeId } from "@/lib/normalize";

const YEAR_PATTERN = /^(\d{4}) CREATORS$/;

const CREATORS_LABS_QUERY = /* GraphQL */ `
  query CreatorsLabs {
    labs(active: true) {
      id
      name
      state
      active
      projects {
        id
        active
      }
    }
  }
`;

function isLabPublished(lab) {
  return lab.active === true;
}

const ANNUAL_VIDEO_TITLE = "Annual Video";

const LAB_PRESS_QUERY = /* GraphQL */ `
  query LabPress($id: ID!) {
    lab(id: $id) {
      id
      press {
        id
        title
        titleZhTw
        url
        state
      }
    }
  }
`;

/**
 * Published lab press item titled Annual Video, or null.
 * @returns {Promise<{ src: string, posterUrl: string | null, title: string } | null>}
 */
export async function getAnnualVideo(labId) {
  "use cache";
  cmsCache(`lab-${labId}`, "annual-video");

  /** @type {import("@/lib/graphql/__generated__/types").LabPressQuery} */
  const data = await graphqlRequest(LAB_PRESS_QUERY, { id: labId });
  const item = (data.lab?.press ?? []).find(
    (p) => p?.title === ANNUAL_VIDEO_TITLE && p.state === "published" && p.url,
  );
  if (!item) return null;

  const url = item.url.trim();
  const id = youtubeId(url);
  return {
    src: id ? `https://www.youtube.com/watch?v=${id}` : url,
    posterUrl: id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null,
    title: item.titleZhTw || item.title || ANNUAL_VIDEO_TITLE,
  };
}

/**
 * Published CREATORS years, newest first. `projectCount` from the API is unreliable,
 * so `hasProjects` comes from the lab's published project list.
 *
 * @returns {Promise<Array<{ year: string, labId: string, name: string, hasProjects: boolean }>>}
 */
export async function getYears() {
  "use cache";
  cmsCache("labs");

  /** @type {import("@/lib/graphql/__generated__/types").CreatorsLabsQuery} */
  const data = await graphqlRequest(CREATORS_LABS_QUERY);

  return (data.labs ?? [])
    .filter((lab) => lab && isLabPublished(lab))
    .map((lab) => {
      const year = lab.name?.trim().match(YEAR_PATTERN)?.[1];
      return year
        ? {
            year,
            labId: lab.id,
            name: lab.name.trim(),
            hasProjects: (lab.projects ?? []).some((p) => p?.active === true),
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

/** Menu year list: published CREATORS labs only, newest first. */
export async function getMenuYears() {
  return getYears();
}
