import { cacheLife, cacheTag } from "next/cache";
import { graphqlRequest } from "@/lib/graphql/client";
import {
  bilingual,
  event,
  formatDate,
  listItems,
  mediaUrl,
  person,
  sanitize,
  youtubeId,
} from "@/lib/normalize";

const LAB_PROJECTS_QUERY = /* GraphQL */ `
  query LabProjects($labId: ID!) {
    projects(labId: $labId) {
      id
      title
      titleZhTw
      sequence
      image1920Media {
        url
      }
      featuredPhotoMedia {
        url
      }
      participants {
        id
        displayName
        nameZhTw
      }
    }
  }
`;

const PROJECT_QUERY = /* GraphQL */ `
  query ProjectDetail($id: ID!) {
    project(id: $id) {
      id
      title
      titleZhTw
      description
      descriptionZhTw
      startDate
      endDate
      participationDisplay
      image1920Media {
        url
      }
      featuredPhotoMedia {
        url
      }
      lab {
        id
        name
      }
      tags {
        id
        name
        nameZhTw
      }
      participants {
        id
        displayName
        nameZhTw
        image1920Media {
          url
        }
      }
      participantCollectives {
        id
        displayName
        nameZhTw
        image1920Media {
          url
        }
      }
      photos {
        id
        description
        sequence
        imageMedia {
          url
        }
      }
      events {
        id
        name
        nameZhTw
        displayName
        startDatetime
        endDatetime
        eventUrl
        location {
          name
          nameZhTw
        }
        eventTypes {
          name
          nameZhTw
        }
        featuredPhotoMedia {
          url
        }
      }
      press {
        id
        title
        titleZhTw
        url
        publishedDate
        content
        contentZhTw
        publisher {
          name
          nameZhTw
        }
      }
    }
  }
`;

const SUMMARY_TITLE = "Summary of Project Outcomes";
const HASHTAG_TITLE = "Hashtag";

function projectSummary(p) {
  return {
    id: p.id,
    title: bilingual(p.titleZhTw, p.title),
    coverUrl: mediaUrl(p.image1920Media) ?? mediaUrl(p.featuredPhotoMedia),
    artists: (p.participants ?? []).filter(Boolean).map(person),
  };
}

/** @returns {Promise<ReturnType<typeof projectSummary>[]>} */
export async function getLabProjects(labId) {
  "use cache";
  cacheLife("hours");
  cacheTag("cms", `lab-${labId}`);

  /** @type {import("@/lib/graphql/__generated__/types").LabProjectsQuery} */
  const data = await graphqlRequest(LAB_PROJECTS_QUERY, { labId });

  return (data.projects ?? [])
    .filter(Boolean)
    .sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0))
    .map(projectSummary);
}

/** Returns null when the project does not exist. */
export async function getProject(id) {
  "use cache";
  cacheLife("hours");
  cacheTag("cms", `project-${id}`);

  /** @type {import("@/lib/graphql/__generated__/types").ProjectDetailQuery} */
  const data = await graphqlRequest(PROJECT_QUERY, { id });
  const p = data.project;
  if (!p?.id) return null;

  const press = (p.press ?? []).filter(Boolean);
  const summaryItem = press.find((item) => item.title === SUMMARY_TITLE);
  const hashtagItem = press.find((item) => item.title === HASHTAG_TITLE);
  const videoItem = press.find((item) => youtubeId(item.url));
  const title = bilingual(p.titleZhTw, p.title);

  return {
    id: p.id,
    labId: p.lab?.id ?? null,
    title,
    coverUrl: mediaUrl(p.image1920Media) ?? mediaUrl(p.featuredPhotoMedia),
    team: [
      ...(p.participants ?? []).filter(Boolean).map(person),
      ...(p.participantCollectives ?? []).filter(Boolean).map(person),
    ],
    participationDisplay: p.participationDisplay ?? null,
    residencyTypes: (p.tags ?? []).filter(Boolean).map((t) => bilingual(t.nameZhTw, t.name)),
    period: { start: formatDate(p.startDate), end: formatDate(p.endDate) },
    hashtags: {
      zh: listItems(hashtagItem?.contentZhTw),
      en: listItems(hashtagItem?.content),
    },
    video: videoItem
      ? { youtubeId: youtubeId(videoItem.url), title: bilingual(videoItem.titleZhTw, videoItem.title) }
      : null,
    summary: {
      zh: sanitize(summaryItem?.contentZhTw),
      en: sanitize(summaryItem?.content),
    },
    description: {
      zh: sanitize(p.descriptionZhTw),
      en: sanitize(p.description),
    },
    photos: (p.photos ?? [])
      .filter((photo) => photo?.imageMedia?.url)
      .sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0))
      .map((photo) => ({
        id: photo.id,
        url: photo.imageMedia.url,
        alt:
          photo.description && !photo.description.startsWith("Backfilled")
            ? photo.description
            : title.zh ?? title.en ?? "",
      })),
    events: (p.events ?? [])
      .filter(Boolean)
      .sort((a, b) => (a.startDatetime ?? "").localeCompare(b.startDatetime ?? ""))
      .map(event),
    press: press
      .filter((item) => item !== summaryItem && item !== hashtagItem && item !== videoItem)
      .filter((item) => item.url)
      .map((item) => ({
        id: item.id,
        title: bilingual(item.titleZhTw, item.title),
        url: item.url,
        publisher: item.publisher ? bilingual(item.publisher.nameZhTw, item.publisher.name) : null,
        publishedDate: formatDate(item.publishedDate),
      })),
  };
}
