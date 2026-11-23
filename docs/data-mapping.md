# Data mapping: design to GraphQL API

Findings from querying the live API (Nov 2026), checked against the Figma screenshots in `../figma_screenshot/` (home, home with menu open, project page sections, about, publications). Schema: `graphql/schema.graphql`.

Status: **OK** = available, **Partial** = available with workarounds, **Missing** = not in the backend.

## Years and menu

| Design | Source | Status |
| --- | --- | --- |
| Header year (`2024 CREATORS`) | `Lab` whose `name` matches `^(\d{4}) CREATORS$` | OK |
| Menu year list (2027–2021) | CREATORS labs | Partial: backend has 2024, 2021, 2020, 2019, 2018. No 2022, 2023, 2025–2027 labs. 2018–2021 return no projects although `projectCount` is 15–17 |
| Menu sections 計劃與團隊 / 年度觀察團 / 活動 / 出版 | site routes | OK (static) |

Other labs (`FUTURE VISION LAB`, `C-LAB Taiwan Sound Lab`) are not part of this site.

## Home `/[year]`

| Design | Source | Status |
| --- | --- | --- |
| 團隊 CREATORS (team name, zh + en) | `project.participants[]` plus `project.participantCollectives[]`, `nameZhTw` / `displayName` | Partial: project 44's team is collective 62 (`莊恩齊、邱傑義、陳政維、劉吉榮` / `CHUANG En-Chi, CHIU Chieh-Yi, CHEN Cheng-Wei, LIOU Ji-Rong`), OK. 吳梓安 and 林亭君 (project 41) have no English names (design: Tzuan WU, Xia LIN) |
| 計畫 PROJECTS (title, zh + en) | `project.titleZhTw` / `title`, ordered by `sequence` | OK. The backend has 8 projects; the design shows 7 (project 43 臨時精神會所 / 陳哲偉 is missing from the design) |
| 年度觀察團 REVIEWING OBSERVER (name zh + en) | contributors with role `觀察員` (`roleId: 7`) | Partial: 李佳霖, 鄧九雲, 王振愷, 葉杏柔 match; 王聖閎 is missing; 楊智翔 has the role but is not in the design; observers are not linked to a year (tag 22 `Reviewing Observer Collectives / 年度觀察團` is not assigned to any contributor or collective) |
| 召集人 CONVENER / 觀察員 OBSERVER label | — | Missing |
| 年度活動 EVENTS | `events(labId)` whose `eventTypes[]` contains `Annual Event / 年度活動` (event type 15, key `annual_event`) | Partial: the type exists but no event uses it yet, so the list is empty. Event 270 `2024 CREATORS開放工作室` (the one in the design) is typed `Exhibition`. The design title "Stick Together! All the CREATORS! —— 2024 CREATORS開放工作室" exists only inside the event description |
| 近期活動 ticker | `events(labId)` sorted by `startDatetime` | OK (all 2024 events are in the past) |

## Project page `/[year]/projects/[id]`

| Design | Source | Status |
| --- | --- | --- |
| 計畫名稱 PROJECT TITLE | `titleZhTw` / `title` | OK |
| 團隊 CREATORS (sidebar) | `participants[]` plus `participantCollectives[]` | Partial (see home) |
| 進駐類型 RESIDENCY TYPE | `tags[]` (`創作／研發進駐` / `Creation/Research Residency`) | OK |
| 進駐期間 RESIDENCY PERIOD | `startDate`, `endDate` | OK |
| Hashtags (bottom bar, `#天文 #ASTRONOMY …`) | `press[]` item titled `Hashtag`: `<li>` items in `contentZhTw` / `content`, paired by position | Partial: identified by title |
| 計畫說明 image | `image1920Media` (project key visual) | OK |
| 計畫說明 PROJECT DESCRIPTION | `descriptionZhTw` / `description` (HTML) | OK |
| 團隊簡介 video | `press[]` item with a YouTube `url` | Partial: identified by URL |
| Video poster image | YouTube thumbnail | Partial: not in the backend |
| 團隊簡介 name + round photo | participant or collective `nameZhTw` / `displayName`, `image1920Media` | Partial: 吳梓安 and 林亭君 only have the Odoo placeholder image (`/web/image/...`) |
| 團隊簡介 text | participant `introductionZhTw` / `introduction` (plain text or HTML); collective `descriptionZhTw` / `description` | OK (林亭君's English text is only in `biography`; project 44 uses the 2ENTER 貳進 collective text) |
| 執行成果摘要 PROJECT SUMMARY | `press[]` item titled `Summary of Project Outcomes`, `contentZhTw` / `content` | Partial: identified by title; English is empty for project 47 |
| 公眾活動 photo carousel | `photos[]` (6 event photos for project 47; the backfilled cover copy is skipped) | OK |
| 公眾活動 list: type, name, date range, time | `events[]`: `eventTypes[]`, `nameZhTw`, `startDatetime` / `endDatetime` (UTC, shown in Asia/Taipei) | OK |
| 公眾活動 地點 location | `location.name` (Chinese, `nameZhTw` is empty) | OK |
| 公眾活動 講師 lecturer | — | Missing: `event.participants` is empty; names only appear in the event description |
| 公眾活動 expanded text | `event.descriptionZhTw` / `description` (HTML) | OK |
| Talk sub-sessions (e.g. `14:00~15:20｜…`) | — | Missing: only inside the description |
| 陪伴顧問 ACCOMPANYING CONSULTANTS (name + zh/en bio) | — | Missing (e.g. 王為豪 WANG Wei-Hao is not in the backend) |
| 年度觀察員 REVIEWING OBSERVER (name) | — | Missing: no link from observer to project |
| 年度觀察員 report link | `press[]` item linking to `mag.clab.org.tw` | Partial: the article exists, but its author (the observer) is not linked |

## About and publications

| Design | Source | Status |
| --- | --- | --- |
| About text (zh + en) | lab with `code: "LAB037"` (lab 37 `CREATORS`), its first project (122 `關於CREATORS`): `descriptionZhTw` / `description` (HTML) | OK |
| About photos | the same project's `photos[]` (6 JPGs, ordered by `sequence`) | OK |
| About Facebook / Instagram / C-LAB links | — | Missing: static in `content/about.js`; Facebook and Instagram URLs not provided |
| 出版 publish: book title (zh + en), description | LAB037 press items | Missing: lab 37 reports `pressCount: 2`, but these are lab-level press records. The API only exposes press through `project.press`, and project 122 has none. Kept as static content in `content/publications.js` |
| 出版 cover image (JPG) and PDF download on click | attachments of LAB037 press items | Missing: `PressType` has no attachment field. The page already renders the cover as a download link when `pdfUrl` is set |

Media host: `https://unzip.clab.org.tw/cdn/...` (`MEDIA_HOSTNAME=unzip.clab.org.tw`). Video thumbnails come from `i.ytimg.com`.

## Data quirks the normalizers handle

- Empty text fields come back as the string `"false"` (Odoo default), not `null`. `lib/graphql/client.js` converts them.
- Rich text is Odoo HTML (`<p data-oe-version="1.2">`, `&nbsp;`); bios are often plain text with line breaks. Both are sanitized or converted to paragraphs.
- `startDatetime` / `endDatetime` are naive UTC (e.g. `2024-08-06T07:00:00` is 15:00 in Taipei, matching the design).
- Chinese text sometimes sits in the English field (`location.name`, `name` of 吳梓安); `bilingual()` moves it to the Chinese slot.
- Odoo placeholder images (`/web/image/...`, 6 KB camera icon) are treated as missing.
- The first photo is often a backfilled copy of the cover (`description: "Backfilled from image_1920 ..."`).
- Press items double as content blocks and are matched by title (`Hashtag`, `Summary of Project Outcomes`) or URL (YouTube, `mag.clab.org.tw`). All 8 projects in 2024 follow this pattern, but a renamed item silently disappears from the site.
- Some 2024 event end dates are two years after the start (`2024.12.01 – 2026.12.01`, also 11-05, 12-06, 12-16).

## Questions for the backend team

1. 2018–2021 labs return no projects even though `projectCount` is 15–17. Will 2022, 2023 and future years be added?
2. Observers: link them to a lab (e.g. assign tag 22 `年度觀察團` plus the year), with a convener flag, and to the project they review (and to their report article). Add 王聖閎. Should 楊智翔 be listed?
3. Advisors (陪伴顧問): add them (name, zh/en bio) and link them to projects.
4. Event lecturers (講師): link speakers to events instead of naming them in the description.
5. Add English names for 吳梓安 (Tzuan WU) and 林亭君 (Xia LIN), and real photos. Assign the `Annual Event` type to the 2024 annual events (at least event 270, 開放工作室).
6. Project 43 (臨時精神會所) is in the backend but not in the design. Which is correct?
7. Can the summary, hashtags, video and observer report become dedicated fields instead of press items matched by title or URL?
8. Publications: expose LAB037's lab-level press items (e.g. `LabType.press` or `presses(labId)`) and their attachments (e.g. `PressType.attachments { name mimetype url }`), so the site can use the JPG as the cover and the PDF as the download. The PDF should be served with `Content-Disposition: attachment`, because the HTML `download` attribute is ignored for files on another domain.
9. Can `"false"` be returned as `null` for empty fields, and role names get `nameZhTw`?
10. Please check the event end dates that fall in 2026.
