# Pages: sections, API data, and display conditions

Every route under `app/`. Data comes from the Odoo GraphQL API unless a row says otherwise.

**Editor** is what a backend content editor has to set. Exact titles are case-sensitive. A row marked **—** is layout or code only.

These strings and switches decide whether a block appears:

- A lab must be active and named `YYYY CREATORS`. A year with no active project stays grey in the menu.
- The 年度觀察團 tag is only for the roster project. The first participant is 召集人. Draft and inactive people are hidden.
- An observation report is press of type `文章/專題`, published, with a URL and the observer as author. Unpublished items keep the name and bio and drop the report link.
- The project summary title must be exactly `Summary of Project Outcomes`. Consultants use `ACCOMPANYING CONSULTANTS` or 陪伴顧問. Hashtags use `Hashtag`. The annual video title must be exactly `Annual Video`.
- Events on the events pages and the ticker must be public. The year-page 年度活動 block instead needs the annual type and status completed.
- 講師 is only people attached directly to that event.
- A photo description that starts with `Backfilled` is ignored.
- About text is the lowest-sequence project in lab `LAB037`. The Facebook and Instagram links are not in the backend.
- A book is published press on the project titled `Publish CREATORS` in that same lab. The first image attachment is the cover. The first PDF attachment is what Read opens.

A year exists only when `labs(active: true)` returns a lab whose `name` matches `YYYY CREATORS`. **Editor:** keep the lab active and name it like `2024 CREATORS`. `hasProjects` is true when that lab has at least one project with `active` on. The default year is the newest year with an active project, otherwise the newest year.

## Shared chrome

Used by every page except `/`, which redirects before the shell.

| Block | When it shows | API and condition | Fields on screen | Editor |
| --- | --- | --- | --- | --- |
| Header `YEAR CREATORS` | Shell `header` is on (default). Hidden on `/about` and `/publications` | Year text is the route year, or the default year when the route has none | Year is hidden when `showYear` is false (`/projects`, `/events`, `/observers`). The word CREATORS always shows | **—** The year comes from the lab name above |
| Bottom bar `about` | Desktop and tablet. On a phone it is inside the menu | No API | Links to `/about`. Inverted when that page is current | **—** |
| Bottom bar slot | Desktop and tablet. Empty when the page passes no slot | Page-specific. See each page | Year page: upcoming ticker. Project page: hashtags. `/events`, `/[year]/events`, `/projects`: search | **—** |
| Menu years | Always, after opening menu | Same lab list as the header, newest first | A year with `hasProjects` links to `/{year}`. A year without projects is grey and not a link | **Editor:** an active project in that lab, or the year stays grey and cannot be opened |
| Menu upcoming events | Phone only, and only when the list is not empty | Same five events as the year-page ticker for the shell's year | Date and name. Links to `/{year}/events?event={id}` | **Editor:** same as the year-page ticker |
| Menu section links | Always, after opening menu | No API | 團隊與計畫 `/projects`, 活動 `/events`, 出版 `/publications`. `about` is an extra phone-only row | **—** |
| Bottom bar `home` | Desktop and tablet | No API | Links to `/{shell year}`. Inverted on the year page | **—** |

## `/`

| Block | When it shows | API and condition | Fields on screen | Editor |
| --- | --- | --- | --- | --- |
| Redirect | Always, when a default year exists | `getDefaultYear()` | Sends the browser to `/{year}` | **Editor:** the site home is whichever year has an active project and is newest |
| 404 | No CREATORS lab at all | Same query | Nothing | **Editor:** at least one active lab named `YYYY CREATORS` |

## `/[year]` — `app/[year]/page.js`

404 when the year is not four digits or no matching lab exists. The page then loads that lab's projects, annual events, observers, the five latest public events, and the annual video.

| Block | When it shows | API and condition | Fields on screen | Editor |
| --- | --- | --- | --- | --- |
| Project list (left column) | Always. Empty copy when the lab has no projects | `projects(labId, active: true)`, excluding the project tagged 年度觀察團 or “reviewing observer”. Sorted by `sequence` ascending | Team (Chinese names joined with `、`, English `displayName` joined with commas; if nobody is linked, `participationDisplay` with the `(N total participants)` suffix removed) and project title. Hover photo, desktop only (`min-width: 64rem`): first gallery photo, else `featuredPhotoMedia`, else `image1920Media`. The photo hides when the pointer is in the column padding or off a row | **Editor:** turn the project `active`. Set `sequence` for order. Link participants for the team name; otherwise the English participation text is used. Do not put the 年度觀察團 tag on a real project or it disappears from this list. Gallery photos whose description starts with `Backfilled` are ignored. The hover image is the first remaining gallery photo, then the featured photo, then the 1920 image |
| Column titles 團隊 / 計畫 | Always, above the list | No extra query | Labels only | **—** |
| Annual video | A matching press item exists | `lab(id).press`. `title` is exactly `Annual Video`, `state === "published"`, and `url` is set | Title is `titleZhTw`, else `title`. A YouTube URL becomes an embed plus poster; any other URL plays directly. The picture is not difference-blended | **Editor:** on the lab, publish a press item whose English title is exactly `Annual Video` and set `url`. A YouTube link is embedded. Any other link is played as a file. Chinese title is the on-screen title |
| Reviewing observers | At least one person or collective | `allParticipants` and `allParticipantsCollective` of the lab project tagged 年度觀察團. A person needs an id and `state` other than `inactive` or `draft`. A collective needs an id. The first row is convener; the rest are observers | Name and photo. Bio prefers `introduction`, then `biography`; a collective uses `description`. Expanded assignments come from other projects' press: `pressTypeInfo.nameZhTw === "文章/專題"`, `state === "published"`, a `url`, and an author id on this roster. Shows team, project title, and report title | **Editor:** one project in the lab must be tagged 年度觀察團 (or “reviewing observer”). Its participant order matters: the first person is 召集人, everyone after is 觀察員. Draft or inactive people are hidden. Fill `introduction` (fallback `biography`) and the photo. A report appears only when that person is the author of a published `文章/專題` press item that has a URL, on some other project in the same lab |
| Annual events | At least one event | `events(labId)` whose type is `annual_event`, whose name looks like “Annual Event”, or whose Chinese or English name contains 年度活動, and `state === "completed"`. `isPublic` is not required. Oldest start first | Name. Expanded: bilingual description, cover (`image1920Media`, else `featuredPhotoMedia`), `eventUrl` (blank counts as none), gallery. Gallery drops featured photos, photos with no URL, descriptions starting with `Backfilled`, and the same file as the cover. Sorted by `sequence` | **Editor:** mark the event completed and give it the annual-event type, or put 年度活動 in the name. Public is not required for this block. Cover is the 1920 image, else the featured photo. A blank event URL is treated as no link. Do not start a gallery description with `Backfilled` |
| Right-column text and rules | The blocks above that exist | Same records | On desktop, while a project row is hovered, text and rules difference-blend over the hover photo. Images and the video stay in their own color, still above the photo | **—** |
| Ticker | At least one public event, otherwise the slot is blank | Public events of this lab (`isPublic === true`), latest five by `startDatetime`, newest first. Today's date and the end date are ignored | Date plus Chinese name, else English. Links to `/{year}/events?event={id}` | **Editor:** tick the event public. The five with the latest start dates are shown, even if they already ended. The end date is not used |

## `/[year]/projects/[id]` — `app/[year]/projects/[id]/page.js`

404 when `id` is not numeric, `project(id)` is missing or `active !== true`, or the project's lab is not this year. **Editor:** the project must stay active and stay in this year's lab, or the URL 404s.

Press used below is `state === "published"` except where an observer article is mentioned. **Editor:** other published press items that have a URL, and are not one of the titles below, are not shown anywhere.

| Block | When it shows | API and condition | Fields on screen | Editor |
| --- | --- | --- | --- | --- |
| Aside: project title | Always | The project | `titleZhTw` / `title`. Click scrolls to the description | **Editor:** fill both language titles. An empty title still leaves the row |
| Aside: team | Always | Participants, then collectives | Same team-name rule as the year page. Still shows `participationDisplay` when nobody is linked. Click scrolls to the team section | **Editor:** link people or a collective. The row stays even when the name is empty |
| Aside section links | Only for sections that render on the right | See the rows below | 執行成果摘要, 公眾活動, 陪伴顧問, 年度觀察員 | **Editor:** a missing section removes its link. Title and team links always stay |
| Residency type | The label always shows. No tags means the label only | `tags`, empty entries dropped | `nameZhTw` and `name` on one line | **Editor:** add tags. No tags means the heading with nothing under it |
| Residency period | Always | `startDate`, `endDate`, formatted `04.10(三) 2024` | A missing date is blank. The `~` stays | **Editor:** set both dates. A missing side stays blank |
| Cover | A URL exists | `image1920Media`, else `featuredPhotoMedia` | Image | **Editor:** upload the 1920 image, or the featured photo as fallback |
| Description | Always | `descriptionZhTw` / `description` | Title again. Both languages empty shows “Not provided.” | **Editor:** write the Chinese and English descriptions or the page says “Not provided.” |
| Team video | A published press URL parses as YouTube | First published press URL with `youtube.com/watch?v=`, `embed/`, `shorts/`, or `youtu.be/` | Video, poster, press title | **Editor:** publish a press item whose URL is a YouTube link. There is no special title. The first matching item is the one that plays |
| Members | At least one person or collective. Otherwise the team name only | People first, then collectives | Name, photo (`image1920Media`; hidden when missing). A person's bio prefers `introduction`, then `biography`. A collective uses `description`. Both languages empty shows “Not provided.” | **Editor:** `introduction` is the bio the site prefers. `biography` is used only when introduction is empty. A collective bio is its description. No photo means no portrait |
| Summary | Chinese or English content exists | Published press whose `title` is exactly `Summary of Project Outcomes` | `contentZhTw` / `content` | **Editor:** publish a press item titled exactly `Summary of Project Outcomes` and fill `content` / `contentZhTw`. A wrong title hides the section |
| Public programs | At least one public event | Project `events` with `isPublic === true`, newest `startDatetime` first | Type (`eventTypes` with the annual-event type removed, else the first type), name, date and time, place. Expanded: bilingual description. No `eventUrl` button | **Editor:** tick the event public. This page does not show the event URL. Give a non-annual type if the type label should not say 年度活動 |
| Program photo slider | Inside public programs, at least one photo | Project `photos` with an image URL whose description does not start with `Backfilled`, by `sequence` | Image. Alt text is the description, else the project title | **Editor:** `sequence` is the order. A description starting with `Backfilled` hides that photo |
| Consultants | At least one author | Published press whose `title` is `ACCOMPANYING CONSULTANTS` or whose `titleZhTw` is 陪伴顧問. One row per author id | Name, bio, photo. No bio means the name only | **Editor:** publish that press item and set the author. The author's introduction, biography, and photo are what show. Repeating the same author does not add a second row |
| Reviewing observer | At least one person | Press whose `pressTypeInfo.nameZhTw` is `文章/專題`. Grouped by author. A published item with a `url` but no author is still a row | Order: name, then each published report, then the bio. ` / 觀察報告` uses the report title's type and only when that person has a published report. The report title sits directly under the name. Unpublished articles omit the report line. Bio prefers `introduction`, then `biography`; hidden when both languages are empty | **Editor:** set the press type to `文章/專題` and set the author, or this block never starts. Publish it and set `url` or the report link is omitted and only the name and bio remain. The author's introduction is the bio |
| Hashtags | At least one tag | Published press whose `title` is exactly `Hashtag`. Chinese and English `content` are paired by position. A missing `#` is added | Desktop and tablet: bottom-bar slot. Phone: after the last section | **Editor:** publish a press item titled exactly `Hashtag`. Put tags in `content` and `contentZhTw` in the same order so each Chinese tag lines up with its English tag |
| TOP | In the page, visible after scrolling one viewport | No API | Scrolls that column to the top | **—** |

## `/[year]/events` — `app/[year]/events/page.js`

404 when the year lab is missing, `?page=` is not a positive integer, or the page is past the end. `?event={id}` wins: it opens that event on the page that contains it. Eight events per page.

| Block | When it shows | API and condition | Fields on screen | Editor |
| --- | --- | --- | --- | --- |
| Search in the bottom bar | Desktop and tablet | No extra query. Filters the loaded list by event name, team name, and instructor names | Label is `{year} 活動` | **—** Search only matches fields already on the row |
| Phone search | Below `md`, above the list | Same filter | Same label. The 活動 EVENTS column title is hidden; its underline stays | **—** |
| Column titles | Always | No API | 活動 EVENTS (from `md`), 團隊 CREATORS (desktop container only). No type or date heading | **—** |
| Rows | The current page of matches. “沒有符合的活動。” when a search matches nothing. “No events.” when the year has none | `events(labId)` with `isPublic === true`, newest `startDatetime` first | Type, bilingual name, team (project participants and collectives, else `participationDisplay`), date, time, `地點｜`, `講師｜`. Instructors are the event's own `participants`, not inherited participants. Expanded: bilingual description, cover, `eventUrl`, gallery (same photo rules as the year page) | **Editor:** tick public or the event is left off this list, including search. 講師 is only the people on this event, not people inherited from the project. Link the event to its project so the team name is filled. Same cover, URL, and `Backfilled` photo rules as the year page |

## `/events` — `app/events/page.js`

404 when there is no default year, or `?page=` / `?event=` fails the same checks as the year events page. Eight per page.

| Block | When it shows | API and condition | Fields on screen | Editor |
| --- | --- | --- | --- | --- |
| Header | CREATORS only | Default year, not printed | | **—** |
| Search | Same placement as `/[year]/events` | Filters name, team, and instructors | Label is 活動 | **—** |
| Rows | Same as the year events page | Public events of every CREATORS year, newest start first. Duplicate ids are dropped | Same columns. The year is not a column | **Editor:** same public, instructor, and team rules as `/[year]/events` |

## `/projects` — `app/projects/page.js`

404 when there is no default year, `?page=` is not a positive integer, or the page is past the end. Eight per page. Search resets to page 1.

| Block | When it shows | API and condition | Fields on screen | Editor |
| --- | --- | --- | --- | --- |
| Header | CREATORS only | Default year | | **—** |
| Search in the bottom bar | Desktop and tablet | Filters team, project title, year, and observer names | Label is 團隊與計畫 | **—** |
| Phone search | Below `md`, above the headings | Same filter | Same label, full content width | **—** |
| Column titles | Always | No API | 團隊, 計畫, an empty year heading, 觀察員. No 年份 YEAR label | **—** |
| Rows | Current page. “沒有符合的計畫。” or “No projects.” | `projects(labId, active: true)` for every year, newest year first, then `sequence`. The 年度觀察團 project is excluded. Duplicate ids are dropped | Team, title, year, observers. An observer is an author of that project's published `文章/專題` press who is also on that year's observer roster. Chinese and English names are one line. Desktop hover photo uses the same image rule and padding hide as the year page | **Editor:** `active` and `sequence` decide who is listed and the order inside a year. The observer column stays empty until that person is on the year's 年度觀察團 roster and is the author of this project's published `文章/專題` item. Hover photo follows the same gallery / featured / 1920 rule, and ignores `Backfilled` descriptions |

## `/observers` — `app/observers/page.js`

404 when there is no default year, or `?page=` is invalid or past the end. Six per page.

| Block | When it shows | API and condition | Fields on screen | Editor |
| --- | --- | --- | --- | --- |
| Header | CREATORS only | Default year | No bottom-bar search | **—** |
| Title and name search | Always | Filters `name` only, in the page | 年度觀察團 REVIEWING OBSERVER. Empty filter copy is “沒有符合的觀察員。” or “No observers.” | **—** Search matches the name only |
| Rows | Current page | `getObservers` for every year, newest year first. Same roster rules as the year page, including convener first | Name, role, photo, bio, and published report assignments. The year is not shown | **Editor:** same roster, order, bio, photo, and published-report rules as the year-page 年度觀察團 block |

## `/about` — `app/about/page.js`

| Block | When it shows | API and condition | Fields on screen | Editor |
| --- | --- | --- | --- | --- |
| Header | Hidden | Default year is still loaded for `home` | | **—** |
| Missing-content line | Lab `LAB037` or its first project is missing | `labs` by `code === "LAB037"`, then that lab's projects, lowest `sequence` | “About content (lab LAB037) is not in the backend yet.” | **Editor:** the about copy is the project with the lowest `sequence` in the lab whose code is `LAB037`. Another project in that lab is not this page |
| Description and photos | The project exists. Empty cells are dropped | `descriptionZhTw` / `description`. Photos need an image URL and a description that does not start with `Backfilled`, by `sequence` | Three-column order: Chinese text, first three photos, English text, fourth photo, links, remaining photos | **Editor:** Chinese and English descriptions, and photos in `sequence` order. A description starting with `Backfilled` drops that photo. Photo order on the page is fixed around the text: 1–3, then 4, then the rest |
| Links | Always, in that grid | Not from the API | FACEBOOK and INSTAGRAM render as muted text because `url` is null. C-LAB 官網 opens `https://clab.org.tw/` in a new tab | **Editor:** these three links are not editable in the backend. They are fixed in the site code |

## `/publications` — `app/publications/page.js`

| Block | When it shows | API and condition | Fields on screen | Editor |
| --- | --- | --- | --- | --- |
| Header | Hidden | Default year is still loaded for `home` | | **—** |
| Empty line | The list is empty | Lab `code === "LAB037"`, project whose `title` is exactly `Publish CREATORS`, press with `state === "published"`, oldest year in the title first | “No publications.” | **Editor:** books are published press items on the project titled exactly `Publish CREATORS` in lab `LAB037`. Put a four-digit year in the title; that year sets the sort, oldest first |
| Title | Every book | Press `titleZhTw` / `title` | | **Editor:** fill both language titles |
| Description | When that language has HTML | `contentZhTw`, then `content` | Sanitized rich text. An empty language renders nothing | **Editor:** `contentZhTw` and `content`. An empty language is skipped, not a placeholder |
| Cover | An image attachment exists (`mimetype` starts with `image/`) | First matching attachment URL | The image. With no image, a grey 3:4 box | **Editor:** attach an image file. The first image attachment is the cover |
| Read / PDF | A PDF attachment exists (`mimetype` starts with `application/pdf`) | First matching attachment URL | With a cover: hover darkens the photo and centers “Read”. Click opens the PDF in a new tab. With a PDF and no cover: a PDF button instead, still a new tab | **Editor:** attach a PDF. The first PDF attachment is the file that opens. No PDF means the cover is not clickable |
