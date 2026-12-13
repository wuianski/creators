import { cmsCache } from "@/lib/graphql/cache";
import { graphqlRequest } from "@/lib/graphql/client";
import { bilingual, sanitize } from "@/lib/normalize";

const PUBLICATIONS_LAB_CODE = "LAB037";
const PUBLICATIONS_PROJECT_TITLE = "Publish CREATORS";

const PUBLICATIONS_LABS_QUERY = /* GraphQL */ `
  query PublicationsLabs {
    labs(limit: 200) {
      id
      code
    }
  }
`;

const PUBLICATIONS_PROJECTS_QUERY = /* GraphQL */ `
  query PublicationsProjects($labId: ID!) {
    projects(labId: $labId) {
      id
      title
      press {
        id
        title
        titleZhTw
        content
        contentZhTw
        state
        attachments {
          id
          name
          mimetype
          url
        }
      }
    }
  }
`;

function firstYear(press) {
  const match = `${press.titleZhTw ?? ""} ${press.title ?? ""}`.match(/\d{4}/);
  return match ? Number(match[0]) : Number.MAX_SAFE_INTEGER;
}

function attachmentUrl(attachments, kind) {
  const file = (attachments ?? []).find((item) => item?.url && item.mimetype?.startsWith(kind));
  return file ? { url: file.url, name: file.name || null } : null;
}

/** Published books from LAB037's Publish CREATORS project, oldest year first. */
export async function getPublications() {
  "use cache";
  cmsCache("publications");

  /** @type {import("@/lib/graphql/__generated__/types").PublicationsLabsQuery} */
  const labsData = await graphqlRequest(PUBLICATIONS_LABS_QUERY);
  const lab = (labsData.labs ?? []).find((item) => item?.code === PUBLICATIONS_LAB_CODE);
  if (!lab) return [];

  /** @type {import("@/lib/graphql/__generated__/types").PublicationsProjectsQuery} */
  const data = await graphqlRequest(PUBLICATIONS_PROJECTS_QUERY, { labId: lab.id });
  const project = (data.projects ?? []).find((item) => item?.title === PUBLICATIONS_PROJECT_TITLE);
  if (!project) return [];

  return (project.press ?? [])
    .filter((item) => item?.state === "published")
    .sort((a, b) => firstYear(a) - firstYear(b) || Number(a.id) - Number(b.id))
    .map((item) => {
      const cover = attachmentUrl(item.attachments, "image/");
      const pdf = attachmentUrl(item.attachments, "application/pdf");
      return {
        id: item.id,
        title: bilingual(item.titleZhTw, item.title),
        description: { zh: sanitize(item.contentZhTw), en: sanitize(item.content) },
        coverUrl: cover?.url ?? null,
        pdfUrl: pdf?.url ?? null,
      };
    });
}
