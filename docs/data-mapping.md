# Data mapping: design to GraphQL API

Findings from querying the live API (Nov 2026). Schema: `graphql/schema.graphql`.

## Years

- A year is a `Lab` whose `name` matches `^(\d{4}) CREATORS$`. Other labs (`FUTURE VISION LAB`, `C-LAB Taiwan Sound Lab`) are not part of this site.
- Labs in the backend: 2024 (`id 20`), 2021 (`23`), 2020 (`24`), 2019 (`25`), 2018 (`26`). There are no 2022 or 2023 labs.
- Only 2024 returns projects. 2018–2021 report `projectCount` 15–17 but `projects(labId)` and `lab.projects` both return `[]`.

## Field map

| Design element | Source |
| --- | --- |
| Header year | `lab.name` (parse the year) |
| Project title | `project.titleZhTw` + `project.title` |
| Project cover | `project.image1920Media.url` (fallback `featuredPhotoMedia.url`) |
| Selected team / artist list | `project.participants[]` (`nameZhTw` + `displayName`) |
| Residency type (進駐類型) | `project.tags[]`, e.g. `Creation/Research Residency` / `創作／研發進駐` |
| Residency period (進駐期間) | `project.startDate`, `project.endDate` |
| Project description (計畫說明) | `project.descriptionZhTw` + `project.description` (HTML) |
| Summary of outcomes (執行成果摘要) | `project.press[]` item titled `Summary of Project Outcomes`, field `contentZhTw` / `content` (HTML) |
| Hashtags in the bottom bar | `project.press[]` item titled `Hashtag`, `<li>` items in `contentZhTw` and `content` |
| Video (申請者介紹) | `project.press[]` item whose `url` is a YouTube link |
| Articles / press links | other `project.press[]` items with a real `url` and `publisher` |
| Photo gallery | `project.photos[]` sorted by `sequence`, `imageMedia.url` |
| Public events (公眾活動) | `project.events[]`: `nameZhTw`, `startDatetime`, `endDatetime`, `location.name`, `eventTypes[]`, `eventUrl`, `featuredPhotoMedia.url` |
| Upcoming-events ticker (近期活動) | `events(labId)` sorted by `startDatetime` (2024 has 31, all in the past) |
| Reviewing observers (年度觀察團) | contributors with role `觀察員` (`roleId: 7`) — incomplete, see gaps |
| Advisors (陪伴顧問) | no data |

Media host: all media URLs are `https://unzip.clab.org.tw/cdn/...` (`MEDIA_HOSTNAME=unzip.clab.org.tw`).

## Data quirks the normalizers must handle

- Empty text fields come back as the string `"false"` (Odoo default), not `null`. Seen in `description`, `startDate`, `endDate`, `nameZhTw`, `press.url`, `press.content`, photo `descriptionZhTw`.
- Rich text is Odoo HTML (`<p data-oe-version="1.2">`, `&nbsp;`). Sanitize before rendering.
- `startDatetime` / `endDatetime` have no time zone and are UTC (e.g. `2024-11-10T06:00:00` is 14:00 in Taipei). Convert to `Asia/Taipei`.
- `location.name` is already Chinese while `location.nameZhTw` is `"false"`.
- `roles[].nameZhTw` is always `null`; some role names are Chinese (`觀察員`, `藝術團體`).
- Some participants have Chinese text in both `name` and `nameZhTw` (e.g. `吳梓安`), so bilingual output must avoid printing the same text twice.
- The first photo is often a backfilled copy of the cover (`description: "Backfilled from image_1920 ..."`).
- Press items double as content blocks and are identified only by title (`Hashtag`, `Summary of Project Outcomes`), which is fragile.
- Some 2024 event end dates are two years after the start (e.g. `2024.12.16 – 2026.12.16`), likely data-entry errors.

## Questions for the backend team

1. 2018–2021 labs return no projects even though `projectCount` is 15–17. Are they in another state, or is a filter hiding them? Will 2022 and 2023 labs be added?
2. Reviewing observers: the design lists five for 2024 (王聖閎 convener, 王振愷, 李佳霖, 葉杏柔, 鄧九雲). Only 葉杏柔, 鄧九雲 and 楊智翔 have the `觀察員` role, and nothing links observers to a year. Can observers be linked to a lab, with a convener flag?
3. Advisors (陪伴顧問): where will this data live?
4. Project `44` (虛擬尋根計畫) has `participantCollectiveCount: 1` but `participantCollectives` and `allParticipantsCollective` are empty; its four artists appear only in `participationDisplay`.
5. Can the summary, hashtags and video become dedicated fields instead of press items matched by title?
6. Can `"false"` be returned as `null` for empty fields?
7. Can role names get `nameZhTw` values?
8. Please confirm that event datetimes are stored in UTC.
9. Several 2024 workshop events end in 2026 (events on 2024-12-01, 12-06 and 12-16). Please check the end dates.
