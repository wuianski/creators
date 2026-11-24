import { cacheLife, cacheTag } from "next/cache";
import { graphqlRequest } from "@/lib/graphql/client";
import { event } from "@/lib/normalize";

const LAB_EVENTS_QUERY = /* GraphQL */ `
  query LabEvents($labId: ID!) {
    events(labId: $labId, isPublic: true, limit: 200) {
      id
      name
      nameZhTw
      displayName
      description
      descriptionZhTw
      eventType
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
      projects {
        id
      }
    }
  }
`;

/** Public events of a lab, oldest first. */
export async function getLabEvents(labId) {
  "use cache";
  cacheLife("hours");
  cacheTag("cms", `lab-${labId}`);

  /** @type {import("@/lib/graphql/__generated__/types").LabEventsQuery} */
  const data = await graphqlRequest(LAB_EVENTS_QUERY, { labId });

  return (data.events ?? [])
    .filter(Boolean)
    .sort((a, b) => (a.startDatetime ?? "").localeCompare(b.startDatetime ?? ""))
    .map(event);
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

/** 年度活動: events with the "Annual Event" (annual_event) type. */
export async function getAnnualEvents(labId) {
  return (await getLabEvents(labId)).filter((e) => e.isAnnual);
}
