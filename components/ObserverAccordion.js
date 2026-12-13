"use client";

import { useState } from "react";
import Image from "next/image";
import RichText from "@/components/RichText";

/**
 * 年度觀察團: one open panel at a time. Header stays the name + role row.
 */
export default function ObserverAccordion({ observers, topBorder = true }) {
  const [openId, setOpenId] = useState(null);

  return (
    <ul className={`divide-y divide-ink ${topBorder ? "border-t border-ink" : ""}`}>
      {observers.map((o) => {
        const open = o.id === openId;
        const panelId = `observer-panel-${o.id}`;
        return (
          <li key={o.id}>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpenId(open ? null : o.id)}
              className="flex w-full cursor-pointer items-center justify-between gap-4 pt-[3px] pb-[18px] text-left hover:opacity-60"
            >
              <span className="text-body font-medium tracking-name">
                {o.name.zh}
                {o.name.zh && o.name.en ? " " : null}
                {o.name.en ? <span lang="en">{o.name.en}</span> : null}
              </span>
              <span className="shrink-0 text-tag">
                {o.role.zh} <span lang="en">{o.role.en}</span>
              </span>
            </button>
            {open ? (
              <div id={panelId} className="pt-3 pb-6">
                {o.assignments?.length ? (
                  <div className="mb-8">
                    <p className="text-tag" >
                      <span className="text-tag font-medium"> 負責團隊｜CREATORS計劃名稱</span> <span lang="en">/ 觀察報告</span>
                    </p>
                    <ul className="mt-2  ">
                      {o.assignments.map((a) => (
                        <li key={a.id} className="py-2">
                          <AssignmentLines assignment={a} />
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                <div className="flex gap-4">
                  <div className="min-w-0 flex-1 text-sm">
                    <RichText html={o.bio.zh} lang="zh-Hant" className="text-sm" />
                    <RichText html={o.bio.en} lang="en" className="mt-4 text-sm" />
                  </div>
                  {o.imageUrl ? (
                    <Image
                      src={o.imageUrl}
                      alt=""
                      width={72}
                      height={72}
                      className="size-[72px] shrink-0 self-start rounded-full object-cover"
                    />
                  ) : null}
                </div>
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

function AssignmentLines({ assignment }) {
  const zhTeamTitle = [assignment.team?.zh, assignment.title?.zh].filter(Boolean).join(" ｜ ");
  const enTeamTitle = [assignment.team?.en, assignment.title?.en].filter(Boolean).join(" ｜ ");
  const reportClass = "block text-sm tracking-name underline underline-offset-2";
  return (
    <>
      {zhTeamTitle ? (
        <span className="block text-sm tracking-name font-medium">{zhTeamTitle}</span>
      ) : null}
      {assignment.report?.zh ? (
        assignment.url ? (
          <a
            href={assignment.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`${reportClass} hover:opacity-60`}
          >
            {assignment.report.zh}
          </a>
        ) : (
          <span className="block text-sm tracking-name">{assignment.report.zh}</span>
        )
      ) : null}
   
    </>
  );
}
