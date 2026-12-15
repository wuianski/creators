import { cmsCache } from "@/lib/graphql/cache";
import { graphqlRequest } from "@/lib/graphql/client";
import { event } from "@/lib/normalize";

const LAB_EVENTS_QUERY = /* GraphQL */ `
  query LabEvents($labId: ID!) {
    events(labId: $labId, limit: 200) {
      id
      name
      nameZhTw
      displayName
      description
      descriptionZhTw
      eventType
      state
      isPublic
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
      image1920Media {
        url
      }
      featuredPhotoMedia {
        url
      }
      photos {
        id
        description
        isFeatured
        sequence
        imageMedia {
          url
        }
      }
      projects {
        id
        participationDisplay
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
      participants {
        id
        displayName
        name
        nameZhTw
      }
    }
  }
`;

async function loadLabEvents(labId) {
  "use cache";
  cmsCache(`lab-${labId}`);

  /** @type {import("@/lib/graphql/__generated__/types").LabEventsQuery} */
  const data = await graphqlRequest(LAB_EVENTS_QUERY, { labId });

  return (data.events ?? [])
    .filter(Boolean)
    .sort((a, b) => (a.startDatetime ?? "").localeCompare(b.startDatetime ?? ""))
    .map(event);
}

/** Public events of a lab, oldest first. */
export async function getLabEvents(labId) {
  return (await loadLabEvents(labId)).filter((e) => e.isPublic);
}

/**
 * 近期活動 ticker items: the latest lab events by start date (newest first).
 * Uses startDatetime only — some 2024 events have end dates two years later.
 * No `Date.now()`: Cache Components forbids wall-clock time during prerender.
 */
export async function getUpcomingEvents(labId, limit = 5) {
  const events = await getLabEvents(labId);
  return events.slice(-limit).reverse();
}

/** 年度活動: completed lab events typed Annual Event / 年度活動. */
export async function getAnnualEvents(labId) {
  return (await loadLabEvents(labId)).filter((e) => e.isAnnual && e.state === "completed");
}
