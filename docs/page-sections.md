# 年度頁與專案頁：區塊、API 資料與顯示條件

涵蓋 `app/[year]/page.js` 與 `app/[year]/projects/[id]/page.js` 畫面上的每個區塊，包含頁首與底欄。資料都來自 Odoo GraphQL。

## 頁面是否存在

| 頁面 | 條件 | 否則 |
| --- | --- | --- |
| `/[year]` | 年度是四位數字，而且對到名稱符合 `YYYY CREATORS`、`active === true` 的 lab | 404 |
| `/[year]/projects/[id]` | id 是數字，專案 `active === true`，而且所屬 lab 就是這個年度 | 404 |

## 年度頁 `app/[year]/page.js`

這頁先呼叫 `labs(active: true)`，再依 lab id 查專案、活動和 press。

| 區塊 | 什麼時候出現 | API 與條件 | 畫面上用到的欄位 |
| --- | --- | --- | --- |
| 頁首 `YEAR CREATORS` | 一定出現 | 只用網址上的年度，沒有另外查資料 | 年度文字 |
| 計劃與團隊 | 一定出現。沒有專案時是空列表 | `projects(labId, active: true)`。排除標籤符合「年度觀察團」或 “reviewing observer” 的那一筆。依 `sequence` 由小到大 | 團隊名（中文 `nameZhTw` 用頓號接、英文 `displayName` 用逗號接；沒有參與者時改用 `participationDisplay`，並去掉後面的 `(N total participants)`）、計畫名稱。封面優先用第一張照片，否則 `featuredPhotoMedia`，再否則 `image1920Media`。照片說明以 `Backfilled` 開頭的不採用 |
| 年度影片 | 有符合的 press 才出現 | `lab(id).press`。`title` 必須剛好是 `Annual Video`、`state === "published"`，而且有 `url` | 標題用 `titleZhTw`，沒有就用 `title`。網址若是 YouTube 會轉成影片與預覽圖，否則原網址播放 |
| 年度觀察團 | 名單至少一人或一個團體才出現 | 同一個 lab 裡，標籤是「年度觀察團」的那筆專案的 `allParticipants`、`allParticipantsCollective`。人要有 id，且 `state` 不是 `inactive` 或 `draft`。團體只要有 id。名單第一個角色是召集人，其餘是觀察員 | 姓名、大頭照。簡介優先 `introduction`，沒有才用 `biography`；團體用 `description`。展開後的負責項目來自其他專案的 press：`pressTypeInfo.nameZhTw === "文章/專題"`、`state === "published"`、有 `url`，而且作者 id 在這份名單裡。顯示團隊名、計畫名稱、報告標題，連結到 `url` |
| 年度活動 | 至少一筆才出現 | `events(labId)`。類型是 `annual_event`、名稱像 “Annual Event”，或中英文含「年度活動」，而且 `state === "completed"`。不看 `isPublic`。依開始時間由舊到新 | 名稱。展開後：中英文說明、封面（`image1920Media`，否則 `featuredPhotoMedia`）、`eventUrl`（空白當成沒有）、活動照片。照片排除 `isFeatured`、沒有圖片網址、說明以 `Backfilled` 開頭，以及和封面同一張的；依 `sequence` 排序 |
| 底欄跑馬燈 | 有活動才出現，否則整格空白 | 同一個 lab 裡 `isPublic === true` 的活動，依 `startDatetime` 取最新 5 筆，新的在前。不看今天日期，也不看結束日期 | 日期加中文名稱（沒有中文用英文）。點了連到 `/{year}/events?event=活動id` |
| 選單年份 | 一定出現 | 同頁首那份 lab 清單，新的年度在前 | 有已發布專案（`projects.active === true`）的年份可點；沒有的年份是灰色、不能點 |
| 選單近期活動 | 只有手機，而且至少一筆才出現 | 和跑馬燈同一份最新 5 筆 | 日期、名稱。連結同樣帶 `?event=活動id` |
| 底欄 about / home / 選單其他連結 | 固定文字 | 不查 API | 團隊與計畫連到 `/projects`（所有年度已發布計畫合成一份列表，新年份在前、同一年依 `sequence`，頁面不顯示年份；每列依序是團隊、計畫、觀察員。觀察員是該計畫已發布「文章/專題」的作者，且作者在該年度觀察團名單裡；中英文都在同一列，不能單獨點，整列連到計畫頁。可搜尋團隊名、計畫名稱與觀察員姓名，每頁 6 筆）。年度觀察團連到 `/observers`（所有年度的觀察團名單合成一份列表，新年份在前、同一年維持召集人在先，頁面不顯示年份；可搜尋姓名，每頁 6 筆）。活動連到 `/events`（所有年度的公開活動合成一份列表，由新到舊，頁面不顯示年份）。出版連到 `/publications` |

## 專案頁 `app/[year]/projects/[id]/page.js`

主資料是 `project(id)`。press 只採用 `state === "published"`。算出來的其他 press（有網址、且不是下面任何一種）沒有畫出來。

| 區塊 | 什麼時候出現 | 資料條件 | 畫面上用到的欄位 |
| --- | --- | --- | --- |
| 頁首 | 一定出現 | 年度來自所屬 lab | 年度文字 |
| 左欄：計畫名稱 | 一定出現 | 專案本身 | `titleZhTw` / `title`。點了捲到「計畫說明」 |
| 左欄：團隊 | 一定出現 | 個人參與者加上團體 | 和年度頁相同的團隊名稱規則。沒有人時仍顯示 `participationDisplay`。點了捲到「團隊簡介」 |
| 左欄章節連結 | 右邊那個區塊存在才列出 | 見下面各區塊 | 執行成果摘要、公眾活動、陪伴顧問、年度觀察員 |
| 進駐類型 | 標題一定出現；沒有標籤就只有標題 | `tags`，只去掉空值 | `nameZhTw` 與 `name` 接在同一行 |
| 進駐期間 | 一定出現 | `startDate`、`endDate`，格式 `04.10(三) 2024` | 沒有日期時該側是空白，中間仍有 `~` |
| 封面 | 有圖才出現 | `image1920Media`，沒有才用 `featuredPhotoMedia` | 圖片網址 |
| 計畫說明 | 一定出現 | 專案的 `descriptionZhTw` / `description` | 再顯示一次計畫名稱。兩邊說明都空時顯示 “Not provided.” |
| 團隊簡介 | 一定出現 | 見下列三列 | |
| 團隊影片 | press 網址能解析成 YouTube id 才出現 | 已發布 press 裡，第一筆 `url` 含 `youtube.com/watch?v=`、`embed/`、`shorts/` 或 `youtu.be/` | 影片網址、預覽圖、press 標題 |
| 成員 | 至少一位參與者或團體才出現；否則只顯示團隊名稱 | 個人在前、團體在後 | 姓名、大頭照（`image1920Media`，沒有就不顯示）。個人簡介優先 `introduction`，沒有用 `biography`；團體用 `description`。簡介兩邊都空時顯示 “Not provided.” |
| 執行成果摘要 | 中文或英文有內容才出現 | 已發布 press，`title` 剛好是 `Summary of Project Outcomes` | `contentZhTw` / `content` |
| 公眾活動 | 至少一筆公開活動才出現 | 專案的 `events`，`isPublic === true`。依 `startDatetime` 由新到舊 | 類型（`eventTypes` 裡先拿掉年度活動類型，沒有就用第一個）、名稱、日期時間、地點。展開後是中英文說明。沒有 `eventUrl` 按鈕 |
| 活動照片輪播 | 公眾活動區塊裡，至少一張才出現 | 專案 `photos`：有圖片網址，且說明不是以 `Backfilled` 開頭。依 `sequence` | 圖片、說明；沒有說明就用計畫名稱 |
| 陪伴顧問 | 至少一位才出現 | 已發布 press，`title` 是 `ACCOMPANYING CONSULTANTS` 或 `titleZhTw` 是「陪伴顧問」。同一位作者只留一次，要有作者 id | 作者姓名、簡介、大頭照。沒有簡介就只顯示名字 |
| 年度觀察員 | 至少一篇報告才出現 | press 的 `pressTypeInfo.nameZhTw === "文章/專題"`、`state === "published"`、有 `url` | 作者姓名（兩邊都空就不顯示）、報告標題（中文沒有就用英文）、連結 `url` |
| Hashtag | 至少一個才出現 | 已發布 press，`title` 剛好是 `Hashtag`。中英文 `content` 依位置交錯配對，沒有 `#` 會自動補上 | 桌機和平板放在底欄中間；手機放在內文最後、年度觀察員之後 |
| TOP | 一定在頁面上，但捲動超過一個螢幕高度才顯示 | 不查 API | 按下回到該頁捲動區頂端 |
| 底欄與選單 | 和年度頁同一套 | 年份清單、近期活動的條件相同 | 這頁沒有跑馬燈。底欄中間在桌機和平板是 hashtag，手機改放在內文底部 |

左欄的「計畫名稱」和「團隊」不管內容空不空都會留著。其餘四個章節連結跟右邊的區塊一起出現或一起消失。
