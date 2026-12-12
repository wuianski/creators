"use client";

import { useEffect, useState } from "react";
import Player from "next-video/player";
import YoutubeVideo from "youtube-video-element/react";
import Instaplay from "player.style/instaplay/react";

const playerStyle = {
  display: "grid",
  width: "100%",
  aspectRatio: "16 / 9",
};

function isYouTube(src) {
  return typeof src === "string" && /youtu\.?be/.test(src);
}

function Poster({ src }) {
  if (!src) return <div className="aspect-video w-full bg-black" />;
  return (
    <div className="aspect-video w-full bg-black">
      <img src={src} alt="" className="h-full w-full object-cover" />
    </div>
  );
}

export default function ProjectVideo({ src, poster, title }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!src) return null;
  if (!mounted) return <Poster src={poster} />;

  if (!isYouTube(src)) {
    return <Player src={src} poster={poster} title={title} theme={Instaplay} style={playerStyle} />;
  }

  return (
    <Instaplay data-next-video style={playerStyle}>
      {poster ? <img slot="poster" src={poster} alt="" decoding="async" aria-hidden="true" /> : null}
      <YoutubeVideo
        slot="media"
        src={src}
        title={title}
        playsInline
        crossOrigin=""
        style={{ gridArea: "1/1" }}
      />
    </Instaplay>
  );
}
