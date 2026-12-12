"use client";

import { useEffect, useRef, useState } from "react";
import { ColumnsPhotoAlbum } from "react-photo-album";
import Lightbox from "yet-another-react-lightbox";
import "react-photo-album/columns.css";
import "yet-another-react-lightbox/styles.css";

function useAlbumPhotos(photos) {
  const signature = photos.map((p) => `${p.id}:${p.url}`).join("|");
  const photosRef = useRef(photos);
  photosRef.current = photos;
  const [album, setAlbum] = useState([]);

  useEffect(() => {
    const next = photosRef.current.map((p) => ({
      key: p.id,
      src: p.url,
      alt: p.alt || "",
      width: 3,
      height: 2,
    }));
    setAlbum(next);
    let cancelled = false;
    Promise.all(
      next.map(
        (photo) =>
          new Promise((resolve) => {
            const img = new window.Image();
            img.onload = () => resolve({ ...photo, width: img.naturalWidth, height: img.naturalHeight });
            img.onerror = () => resolve(photo);
            img.src = photo.src;
          }),
      ),
    ).then((measured) => {
      if (!cancelled) setAlbum(measured);
    });
    return () => {
      cancelled = true;
    };
  }, [signature]);

  return album;
}

export default function EventPhotoAlbum({ photos }) {
  const [index, setIndex] = useState(-1);
  const album = useAlbumPhotos(photos ?? []);

  if (!photos?.length) return null;

  return (
    <div className="mt-4">
      <ColumnsPhotoAlbum
        photos={album}
        columns={2}
        spacing={8}
        onClick={({ index: i }) => setIndex(i)}
        componentsProps={{
          button: { className: "cursor-pointer" },
        }}
      />
      <Lightbox
        open={index >= 0}
        index={index}
        close={() => setIndex(-1)}
        slides={album}
        controller={{ closeOnBackdropClick: true }}
      />
    </div>
  );
}
