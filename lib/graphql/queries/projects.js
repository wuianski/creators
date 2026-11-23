import { cacheLife, cacheTag } from "next/cache";
import { graphqlRequest } from "@/lib/graphql/client";
import {
  bilingual,
  event,
  formatDate,
  hashtags,
  mediaUrl,
  person,
  sanitize,
  teamCollective,
  teamMember,
  teamNames,
  youtubeId,
} from "@/lib/normalize";

const LAB_PROJECTS_QUERY = /* GraphQL */ `
  query LabProjects($labId: ID!) {
    projects(labId: $labId) {
      id
      title
      titleZhTw
      sequence
      participationDisplay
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
      participantCollectives {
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
        introduction
        introductionZhTw
        biography
        biographyZhTw
        image1920Media {
          url
        }
      }
      participantCollectives {
        id
        displayName
        nameZhTw
        description
        descriptionZhTw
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
        description
        descriptionZhTw
        startDatetime
        endDatetime
        eventUrl
        location {
          name
          nameZhTw
        }
        eventType
        eventTypes {
          name
          nameZhTw
        }
        image1920Media {
          url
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
const OBSERVER_REPORT_HOST = "mag.clab.org.tw";

function isHost(url, host) {
  try {
    return new URL(url).hostname === host;
  } catch {
    return false;
  }
}

function projectSummary(p) {
  const members = [...(p.participants ?? []), ...(p.participantCollectives ?? [])]
    .filter(Boolean)
    .map(person);
  return {
    id: p.id,
    title: bilingual(p.titleZhTw, p.title),
    coverUrl: mediaUrl(p.image1920Media) ?? mediaUrl(p.featuredPhotoMedia),
    team: teamNames(members, p.participationDisplay),
    members,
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
  const reportItems = press.filter((item) => isHost(item.url, OBSERVER_REPORT_HOST));
  const known = new Set([summaryItem, hashtagItem, videoItem, ...reportItems]);

  const title = bilingual(p.titleZhTw, p.title);
  const members = [
    ...(p.participants ?? []).filter(Boolean).map(teamMember),
    ...(p.participantCollectives ?? []).filter(Boolean).map(teamCollective),
  ];
  const videoId = youtubeId(videoItem?.url);

  return {
    id: p.id,
    labId: p.lab?.id ?? null,
    title,
    coverUrl: mediaUrl(p.image1920Media) ?? mediaUrl(p.featuredPhotoMedia),
    team: teamNames(members, p.participationDisplay),
    members,
    residencyTypes: (p.tags ?? []).filter(Boolean).map((t) => bilingual(t.nameZhTw, t.name)),
    period: { start: formatDate(p.startDate), end: formatDate(p.endDate) },
    hashtags: hashtags(hashtagItem?.contentZhTw, hashtagItem?.content),
    video: videoId
      ? {
          youtubeId: videoId,
          posterUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
          title: bilingual(videoItem.titleZhTw, videoItem.title),
        }
      : null,
    description: { zh: sanitize(p.descriptionZhTw), en: sanitize(p.description) },
    summary: { zh: sanitize(summaryItem?.contentZhTw), en: sanitize(summaryItem?.content) },
    eventPhotos: (p.photos ?? [])
      .filter((photo) => photo?.imageMedia?.url && !photo.description?.startsWith("Backfilled"))
      .sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0))
      .map((photo) => ({
        id: photo.id,
        url: photo.imageMedia.url,
        alt: photo.description || title.zh || title.en || "",
      })),
    events: (p.events ?? [])
      .filter(Boolean)
      .sort((a, b) => (a.startDatetime ?? "").localeCompare(b.startDatetime ?? ""))
      .map(event),
    // Not in the backend yet (see docs/data-mapping.md).
    advisors: [],
    observer: {
      person: null,
      reports: reportItems.map((item) => ({
        id: item.id,
        title: bilingual(item.titleZhTw, item.title),
        url: item.url,
      })),
    },
    press: press
      .filter((item) => !known.has(item) && item.url)
      .map((item) => ({
        id: item.id,
        title: bilingual(item.titleZhTw, item.title),
        url: item.url,
        publisher: item.publisher ? bilingual(item.publisher.nameZhTw, item.publisher.name) : null,
        publishedDate: formatDate(item.publishedDate),
      })),
  };
}
