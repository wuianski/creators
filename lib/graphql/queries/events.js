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
  }
`;

/** Public events of a lab, newest first. */
export async function getLabEvents(labId) {
  "use cache";
  cacheLife("hours");
  cacheTag("cms", `lab-${labId}`);

  /** @type {import("@/lib/graphql/__generated__/types").LabEventsQuery} */
  const data = await graphqlRequest(LAB_EVENTS_QUERY, { labId });

  return (data.events ?? [])
    .filter(Boolean)
    .sort((a, b) => (b.startDatetime ?? "").localeCompare(a.startDatetime ?? ""))
    .map(event);
}
