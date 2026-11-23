import { cacheLife, cacheTag } from "next/cache";
import { graphqlRequest } from "@/lib/graphql/client";
import { bilingual, mediaUrl, sanitize } from "@/lib/normalize";

// The about page is the first project of the lab with this code ("CREATORS", lab 37).
const ABOUT_LAB_CODE = "LAB037";

const ABOUT_LABS_QUERY = /* GraphQL */ `
  query AboutLabs {
    labs(limit: 200) {
      id
      code
    }
  }
`;

const ABOUT_PROJECTS_QUERY = /* GraphQL */ `
  query AboutProjects($labId: ID!) {
    projects(labId: $labId) {
      id
      title
      titleZhTw
      description
      descriptionZhTw
      sequence
      photos {
        id
        description
        descriptionZhTw
        sequence
        imageMedia {
          url
        }
      }
    }
  }
`;

/** Returns null when the about lab or its project is missing. */
export async function getAbout() {
  "use cache";
  cacheLife("hours");
  cacheTag("cms", "about");

  /** @type {import("@/lib/graphql/__generated__/types").AboutLabsQuery} */
  const labsData = await graphqlRequest(ABOUT_LABS_QUERY);
  const lab = (labsData.labs ?? []).find((l) => l?.code === ABOUT_LAB_CODE);
  if (!lab) return null;

  /** @type {import("@/lib/graphql/__generated__/types").AboutProjectsQuery} */
  const data = await graphqlRequest(ABOUT_PROJECTS_QUERY, { labId: lab.id });
  const project = (data.projects ?? [])
    .filter(Boolean)
    .sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0))[0];
  if (!project) return null;

  const title = bilingual(project.titleZhTw, project.title);
  return {
    title,
    description: { zh: sanitize(project.descriptionZhTw), en: sanitize(project.description) },
    photos: (project.photos ?? [])
      .filter((photo) => mediaUrl(photo?.imageMedia) && !photo.description?.startsWith("Backfilled"))
      .sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0))
      .map((photo) => ({
        id: photo.id,
        url: mediaUrl(photo.imageMedia),
        alt: photo.descriptionZhTw || photo.description || title.zh || title.en || "",
      })),
  };
}
