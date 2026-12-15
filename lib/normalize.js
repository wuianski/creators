import "server-only";
import sanitizeHtml from "sanitize-html";

const TIME_ZONE = "Asia/Taipei";
const CJK = /[\u3400-\u9fff\uf900-\ufaff]/;

/** @typedef {{ zh: string | null, en: string | null }} Bilingual */

/**
 * Pair a Chinese and an English value. Chinese text found only in the English
 * field moves to `zh`; the English value is dropped when identical.
 * @returns {Bilingual}
 */
export function bilingual(zh, en) {
  let z = zh?.trim() || null;
  let e = en?.trim() || null;
  if (!z && e && CJK.test(e)) [z, e] = [e, null];
  return { zh: z, en: e && e !== z ? e : null };
}

// Odoo serves a camera-icon placeholder from /web/image/ when no image is set.
export function mediaUrl(media) {
  const url = media?.url ?? null;
  return url && !url.includes("/web/image/") ? url : null;
}

const SANITIZE_OPTIONS = {
  allowedTags: ["p", "br", "strong", "b", "em", "i", "u", "a", "ul", "ol", "li", "h2", "h3", "h4", "blockquote"],
  allowedAttributes: { a: ["href", "target", "rel"] },
  transformTags: {
    a: sanitizeHtml.simpleTransform("a", { target: "_blank", rel: "noopener noreferrer" }),
    div: "p",
  },
};

export function sanitize(html) {
  if (!html) return null;
  const clean = sanitizeHtml(html.replace(/&nbsp;/g, " "), SANITIZE_OPTIONS).trim();
  return clean.replace(/<p>\s*<\/p>/g, "") || null;
}

function escapeHtml(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Sanitized HTML from either Odoo HTML or plain text with line breaks. */
export function richText(value) {
  if (!value?.trim()) return null;
  if (/<[a-z][\s\S]*>/i.test(value)) return sanitize(value);
  const paragraphs = value
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br>")}</p>`);
  return paragraphs.join("") || null;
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

/** Pair Chinese and English hashtags by position: ["#天文", "#astronomy", "#人工智慧", "#AI"]. */
export function hashtags(zhHtml, enHtml) {
  const zh = listItems(zhHtml);
  const en = listItems(enHtml);
  const tags = [];
  for (let i = 0; i < Math.max(zh.length, en.length); i++) {
    for (const tag of [zh[i], en[i]]) {
      if (!tag) continue;
      const normalized = tag.startsWith("#") ? tag : `#${tag}`;
      if (!tags.includes(normalized)) tags.push(normalized);
    }
  }
  return tags;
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

// Backend datetimes are naive UTC.
function parseUtc(dateTimeString) {
  if (!dateTimeString) return null;
  const hasZone = /[zZ]|[+-]\d\d:?\d\d$/.test(dateTimeString);
  const date = new Date(hasZone ? dateTimeString : `${dateTimeString}Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Event schedule in Taipei time, as in the design:
 * { date: "2024.07.20(六)-08.03(六)", time: "14:00-17:00" }
 */
export function eventSchedule(startString, endString) {
  const start = parseUtc(startString);
  if (!start) return null;
  const s = parts(start);
  const end = parseUtc(endString);
  const e = end && end > start ? parts(end) : null;

  const startDay = `${s.year}.${s.month}.${s.day}(${s.weekday})`;
  let date = startDay;
  if (e && `${e.year}${e.month}${e.day}` !== `${s.year}${s.month}${s.day}`) {
    const endDay = `${e.month}.${e.day}(${e.weekday})`;
    date = `${startDay}-${e.year === s.year ? endDay : `${e.year}.${endDay}`}`;
  }
  const time = e ? `${s.hour}:${s.minute}-${e.hour}:${e.minute}` : `${s.hour}:${s.minute}`;
  return { date, time };
}

export function person(contributor) {
  return {
    id: contributor.id,
    name: bilingual(contributor.nameZhTw, contributor.displayName ?? contributor.name),
    imageUrl: mediaUrl(contributor.image1920Media),
  };
}

/** Team member with the bio shown in 團隊簡介. */
export function teamMember(contributor) {
  return {
    ...person(contributor),
    bio: {
      zh: richText(contributor.introductionZhTw ?? contributor.biographyZhTw),
      en: richText(contributor.introduction ?? contributor.biography),
    },
  };
}

/** Collective (e.g. project 44's four artists) as a team member; its bio is the collective description. */
export function teamCollective(collective) {
  return {
    ...person(collective),
    bio: {
      zh: richText(collective.descriptionZhTw),
      en: richText(collective.description),
    },
  };
}

/**
 * Team names as one bilingual line: "莊恩齊、邱傑義" / "CHUANG En-Chi, CHIU Chieh-Yi".
 * Falls back to the English `participationDisplay` text when no participants are linked.
 */
export function teamNames(members, participationDisplay) {
  if (members.length) {
    const zh = members.map((m) => m.name.zh).filter(Boolean);
    const en = members.map((m) => m.name.en).filter(Boolean);
    return { zh: zh.join("、") || null, en: en.join(", ") || null };
  }
  const fallback = participationDisplay?.replace(/\s*\(\d+ total participants?\)\s*$/, "").trim();
  return bilingual(null, fallback);
}

const OBSERVER_GROUP_TAG = /年度觀察團|reviewing observer/i;

/** Lab project tagged 年度觀察團 — its participants are that year's observers. */
export function isObserverGroupProject(project) {
  return (project?.tags ?? []).some((t) =>
    OBSERVER_GROUP_TAG.test(`${t.nameZhTw ?? ""} ${t.name ?? ""}`),
  );
}

const ANNUAL_EVENT = "annual_event";

function typeKey(name) {
  return name?.trim().toLowerCase().replace(/[\s-]+/g, "_") ?? "";
}

function isAnnualType(t) {
  return (
    typeKey(t.name) === ANNUAL_EVENT ||
    /annual\s*event/i.test(t.name ?? "") ||
    /年度活動/.test(`${t.nameZhTw ?? ""} ${t.name ?? ""}`)
  );
}

function eventGallery(photos, featuredUrl) {
  return (photos ?? [])
    .filter((photo) => photo && photo.isFeatured !== true)
    .filter((photo) => photo.imageMedia?.url && !photo.description?.startsWith("Backfilled"))
    .sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0))
    .map((photo) => {
      const url = mediaUrl(photo.imageMedia);
      if (!url || url === featuredUrl) return null;
      return { id: photo.id, url, alt: photo.description || "" };
    })
    .filter(Boolean);
}

export function event(e) {
  const types = (e.eventTypes ?? []).filter(Boolean);
  const isAnnual = e.eventType === ANNUAL_EVENT || types.some(isAnnualType);
  const type = types.find((t) => !isAnnualType(t)) ?? types[0];
  const imageUrl = mediaUrl(e.image1920Media) ?? mediaUrl(e.featuredPhotoMedia);
  return {
    isAnnual,
    state: e.state ?? null,
    isPublic: e.isPublic === true,
    id: e.id,
    name: bilingual(e.nameZhTw, e.name ?? e.displayName),
    schedule: eventSchedule(e.startDatetime, e.endDatetime),
    startDatetime: e.startDatetime,
    type: type ? bilingual(type.nameZhTw, type.name) : null,
    location: e.location ? bilingual(e.location.nameZhTw, e.location.name) : null,
    description: { zh: sanitize(e.descriptionZhTw), en: sanitize(e.description) },
    url: e.eventUrl?.trim() || null,
    imageUrl,
    photos: eventGallery(e.photos, imageUrl),
    projectIds: (e.projects ?? []).filter(Boolean).map((p) => p.id),
    team: eventTeam(e.projects),
    instructors: instructorNames(e.participants),
  };
}

/** Direct event participants (`participants`, not inherited). One display line plus names for search. */
function instructorNames(participants) {
  const people = (participants ?? []).filter(Boolean).map((p) => bilingual(p.nameZhTw, p.displayName ?? p.name));
  const label = people.map((p) => p.zh || p.en).filter(Boolean);
  if (!label.length) return null;
  return {
    label: label.join("、"),
    en: people.map((p) => p.en).filter(Boolean).join(", ") || null,
  };
}

/** Team names of the projects this event belongs to. */
function eventTeam(projects) {
  const teams = (projects ?? []).filter(Boolean).map((project) => {
    const members = [...(project.participants ?? []), ...(project.participantCollectives ?? [])]
      .filter(Boolean)
      .map(person);
    return teamNames(members, project.participationDisplay);
  });
  const zh = teams.map((team) => team.zh).filter(Boolean);
  const en = teams.map((team) => team.en).filter(Boolean);
  if (!zh.length && !en.length) return null;
  return { zh: zh.join("、") || null, en: en.join(", ") || null };
}
