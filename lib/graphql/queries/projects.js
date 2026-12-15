import { cmsCache } from "@/lib/graphql/cache";
import { graphqlRequest } from "@/lib/graphql/client";
import {
  bilingual,
  event,
  formatDate,
  hashtags,
  mediaUrl,
  person,
  isObserverGroupProject,
  sanitize,
  teamCollective,
  teamMember,
  teamNames,
  youtubeId,
} from "@/lib/normalize";

const LAB_PROJECTS_QUERY = /* GraphQL */ `
  query LabProjects($labId: ID!) {
    projects(labId: $labId, active: true) {
      id
      title
      titleZhTw
      sequence
      participationDisplay
      tags {
        name
        nameZhTw
      }
      image1920Media {
        url
      }
      featuredPhotoMedia {
        url
      }
      photos {
        description
        sequence
        imageMedia {
          url
        }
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
      state
      active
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
        state
        isPublic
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
        state
        pressTypeInfo {
          name
          nameZhTw
        }
        author {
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
const CONSULTANTS_TITLE = "ACCOMPANYING CONSULTANTS";
const ARTICLE_TYPE = "文章/專題";

function isConsultantsPress(item) {
  return (
    item?.state === "published" &&
    (item.title === CONSULTANTS_TITLE || item.titleZhTw === "陪伴顧問")
  );
}

function isObserverArticle(item) {
  return item?.pressTypeInfo?.nameZhTw === ARTICLE_TYPE;
}

/** One block per author: name, published reports only, then the bilingual bio. */
function observerPeople(items) {
  const people = [];
  const byAuthor = new Map();
  for (const item of items) {
    const report =
      item.state === "published" && item.url
        ? { id: item.id, title: bilingual(item.titleZhTw, item.title), url: item.url }
        : null;
    const author = item.author;
    if (!author?.id) {
      if (report) people.push({ id: item.id, name: bilingual(null, null), bio: { zh: null, en: null }, reports: [report] });
      continue;
    }
    let entry = byAuthor.get(author.id);
    if (!entry) {
      const member = teamMember(author);
      entry = { id: author.id, name: member.name, bio: member.bio, reports: [] };
      byAuthor.set(author.id, entry);
      people.push(entry);
    }
    if (report) entry.reports.push(report);
  }
  return people;
}

function galleryUrls(photos) {
  return (photos ?? [])
    .filter((photo) => photo?.imageMedia?.url && !photo.description?.startsWith("Backfilled"))
    .sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0))
    .map((photo) => mediaUrl(photo.imageMedia))
    .filter(Boolean);
}

function projectSummary(p) {
  const members = [...(p.participants ?? []), ...(p.participantCollectives ?? [])]
    .filter(Boolean)
    .map(person);
  const gallery = galleryUrls(p.photos);
  return {
    id: p.id,
    title: bilingual(p.titleZhTw, p.title),
    coverUrl: mediaUrl(p.image1920Media) ?? mediaUrl(p.featuredPhotoMedia),
    featuredUrl: gallery[0] ?? mediaUrl(p.featuredPhotoMedia) ?? mediaUrl(p.image1920Media),
    team: teamNames(members, p.participationDisplay),
    members,
  };
}

/** Published lab projects, oldest sequence first. */
export async function getLabProjects(labId) {
  "use cache";
  cmsCache(`lab-${labId}`);

  /** @type {import("@/lib/graphql/__generated__/types").LabProjectsQuery} */
  const data = await graphqlRequest(LAB_PROJECTS_QUERY, { labId });

  return (data.projects ?? [])
    .filter((p) => p && !isObserverGroupProject(p))
    .sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0))
    .map(projectSummary);
}

/** Returns null when the project does not exist. */
export async function getProject(id) {
  "use cache";
  cmsCache(`project-${id}`);

  /** @type {import("@/lib/graphql/__generated__/types").ProjectDetailQuery} */
  const data = await graphqlRequest(PROJECT_QUERY, { id });
  const p = data.project;
  if (!p?.id || p.active !== true) return null;

  const publishedPress = (p.press ?? []).filter((item) => item?.state === "published");
  const publishedEvents = (p.events ?? []).filter((e) => e?.isPublic === true);
  const summaryItem = publishedPress.find((item) => item.title === SUMMARY_TITLE);
  const hashtagItem = publishedPress.find((item) => item.title === HASHTAG_TITLE);
  const videoItem = publishedPress.find((item) => youtubeId(item.url));
  const consultantItems = publishedPress.filter(isConsultantsPress);
  const reportItems = (p.press ?? []).filter(isObserverArticle);
  const known = new Set([summaryItem, hashtagItem, videoItem, ...consultantItems, ...reportItems]);

  const advisors = [];
  const seenAdvisors = new Set();
  for (const item of consultantItems) {
    const author = item.author;
    if (!author?.id || seenAdvisors.has(author.id)) continue;
    seenAdvisors.add(author.id);
    advisors.push(teamMember(author));
  }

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
          src: `https://www.youtube.com/watch?v=${videoId}`,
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
    events: publishedEvents
      .sort((a, b) => (b.startDatetime ?? "").localeCompare(a.startDatetime ?? ""))
      .map(event),
    advisors,
    observer: {
      people: observerPeople(reportItems),
    },
    press: publishedPress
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
