import { cacheLife } from "next/cache";
import { graphqlRequest } from "@/lib/graphql/client";

const ACTIVE_LABS_QUERY = /* GraphQL */ `
  query ActiveLabs {
    labs(active: true) {
      id
      name
      nameZhTw
    }
  }
`;

/**
 * @returns {Promise<NonNullable<import("@/lib/graphql/__generated__/types").ActiveLabsQuery["labs"]>>}
 */
export async function getActiveLabs() {
  "use cache";
  cacheLife("minutes");

  const data = await graphqlRequest(ACTIVE_LABS_QUERY);
  return (data.labs ?? []).filter(Boolean);
}
