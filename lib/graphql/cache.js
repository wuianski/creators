import { cacheLife, cacheTag } from "next/cache";

/**
 * Tag CMS reads so `POST /api/revalidate` can expire them.
 * Production keeps an hourly cache; `next dev` expires almost immediately
 * so a browser refresh after a backend publish/draft hits GraphQL.
 */
export function cmsCache(...tags) {
  if (process.env.NODE_ENV === "production") {
    cacheLife("hours");
  } else {
    cacheLife("cmsDev");
  }
  cacheTag("cms", ...tags);
}
