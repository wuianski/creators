import { cacheLife, cacheTag } from "next/cache";
import { graphqlRequest } from "@/lib/graphql/client";
import { bilingual, person } from "@/lib/normalize";

// Role "觀察員". Observers are not linked to a year yet (see docs/data-mapping.md).
const OBSERVER_ROLE_ID = "7";

const OBSERVERS_QUERY = /* GraphQL */ `
  query Observers($roleId: ID!) {
    contributors(roleId: $roleId, limit: 50) {
      items {
        id
        displayName
        nameZhTw
        image1920Media {
          url
        }
      }
    }
  }
`;

export async function getObservers() {
  "use cache";
  cacheLife("hours");
  cacheTag("cms", "observers");

  /** @type {import("@/lib/graphql/__generated__/types").ObserversQuery} */
  const data = await graphqlRequest(OBSERVERS_QUERY, { roleId: OBSERVER_ROLE_ID });

  // No convener flag in the backend, so everyone is labeled as an observer.
  const role = bilingual("觀察員", "OBSERVER");
  return (data.contributors?.items ?? []).filter(Boolean).map((c) => ({ ...person(c), role }));
}
