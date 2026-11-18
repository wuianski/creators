import "server-only";
import sanitizeHtml from "sanitize-html";

const TIME_ZONE = "Asia/Taipei";

/** @typedef {{ zh: string | null, en: string | null }} Bilingual */

/**
 * Pair a Chinese and an English value; drops the English one when identical.
 * @returns {Bilingual}
 */
export function bilingual(zh, en) {
  const z = zh?.trim() || null;
  const e = en?.trim() || null;
  return { zh: z, en: e && e !== z ? e : null };
}

export function mediaUrl(media) {
  return media?.url ?? null;
}

export function sanitize(html) {
  if (!html) return null;
  const clean = sanitizeHtml(html.replace(/&nbsp;/g, " "), {
    allowedTags: ["p", "br", "strong", "b", "em", "i", "u", "a", "ul", "ol", "li", "h2", "h3", "h4", "blockquote"],
    allowedAttributes: { a: ["href", "target", "rel"] },
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", { target: "_blank", rel: "noopener noreferrer" }),
    },
  }).trim();
  return clean.replace(/<p>\s*<\/p>/g, "") || null;
}

/** Text of each `<li>` in an HTML list. */
export function listItems(html) {
  if (!html) return [];
  return [...html.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)]
    .map((m) =>
      sanitizeHtml(m[1].replace(/&nbsp;/g, " "), { allowedTags: [], allowedAttributes: {} })
        .replace(/&amp;/g, "&")
        .trim(),
    )
    .filter(Boolean);
}

export function youtubeId(url) {
  if (!url) return null;
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  return match?.[1] ?? null;
}

const weekday = new Intl.DateTimeFormat("zh-TW", { weekday: "narrow", timeZone: TIME_ZONE });

function parts(date) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(date)
      .map(({ type, value }) => [type, value]),
  );
  return { ...p, weekday: weekday.format(date) };
}

/** "2024-04-10" -> "04.10(三) 2024" */
export function formatDate(dateString) {
  if (!dateString) return null;
  const date = new Date(`${dateString}T00:00:00+08:00`);
  if (Number.isNaN(date.getTime())) return null;
  const p = parts(date);
  return `${p.month}.${p.day}(${p.weekday}) ${p.year}`;
}

/** Backend datetimes are naive UTC: "2024-11-10T06:00:00" -> "2024.11.10(日) 14:00" */
export function formatDateTime(dateTimeString) {
  if (!dateTimeString) return null;
  const date = new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(dateTimeString) ? dateTimeString : `${dateTimeString}Z`);
  if (Number.isNaN(date.getTime())) return null;
  const p = parts(date);
  return `${p.year}.${p.month}.${p.day}(${p.weekday}) ${p.hour}:${p.minute}`;
}

export function person(contributor) {
  return {
    id: contributor.id,
    name: bilingual(contributor.nameZhTw, contributor.displayName ?? contributor.name),
    imageUrl: mediaUrl(contributor.image1920Media),
  };
}

export function event(e) {
  return {
    id: e.id,
    name: bilingual(e.nameZhTw, e.name ?? e.displayName),
    start: formatDateTime(e.startDatetime),
    end: formatDateTime(e.endDatetime),
    startDatetime: e.startDatetime,
    location: e.location ? bilingual(e.location.nameZhTw, e.location.name) : null,
    types: (e.eventTypes ?? []).filter(Boolean).map((t) => bilingual(t.nameZhTw, t.name)),
    url: e.eventUrl ?? null,
    imageUrl: mediaUrl(e.featuredPhotoMedia),
  };
}
