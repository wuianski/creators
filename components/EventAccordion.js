"use client";

import { useState } from "react";
import Image from "next/image";
import Bilingual from "@/components/Bilingual";
import EventPhotoAlbum from "@/components/EventPhotoAlbum";
import RichText from "@/components/RichText";

/**
 * 年度活動: one open panel at a time. Header stays the event title row.
 */
export default function EventAccordion({ events }) {
  const [openId, setOpenId] = useState(null);

  return (
    <ul className="divide-y divide-ink border-t border-ink">
      {events.map((e) => {
        const open = e.id === openId;
        const panelId = `event-panel-${e.id}`;
        return (
          <li key={e.id}>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpenId(open ? null : e.id)}
              className="w-full cursor-pointer pt-[3px] pb-[18px] text-left hover:opacity-60"
            >
              <Bilingual value={e.name} className="text-body font-medium tracking-name" />
            </button>
            {open ? (
              <div id={panelId} className="pt-3 pb-6">
                <div className="grid grid-cols-[1fr_auto] items-start gap-4">
                  <div className="min-w-0">
                    <RichText html={e.description.zh} lang="zh-Hant" className="text-sm leading-7" />
                    <RichText html={e.description.en} lang="en" className="mt-4 text-sm leading-7" />
                  </div>
                  {e.imageUrl ? (
                    <Image
                      src={e.imageUrl}
                      alt=""
                      width={112}
                      height={148}
                      className="h-[148px] w-[112px] shrink-0 object-cover"
                    />
                  ) : null}
                </div>
                {e.url ? (
                  <a
                    href={e.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 block break-all text-sm underline underline-offset-2 hover:opacity-60"
                  >
                    {e.url.replace(/\/$/, "")}
                  </a>
                ) : null}
                <div className="pt-9">
                  <EventPhotoAlbum photos={e.photos} />
                </div>
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
