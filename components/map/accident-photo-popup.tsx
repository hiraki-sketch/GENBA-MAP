"use client";

import { useEffect, useState } from "react";

import { listAccidentPhotosAction } from "@/app/map/actions";

type AccidentPhotoPopupProps = {
  publicId: string;
};

export function AccidentPhotoPopup({ publicId }: AccidentPhotoPopupProps) {
  const [photoIds, setPhotoIds] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    void listAccidentPhotosAction(publicId)
      .then((photos) => {
        if (!cancelled) {
          setPhotoIds(photos.map((photo) => photo.id));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError("写真を読み込めませんでした。");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [publicId]);

  if (error) {
    return <p className="m-0 text-sm text-[#c10007]">{error}</p>;
  }

  if (photoIds === null) {
    return <p className="m-0 text-sm text-[#364153]">写真を読み込み中...</p>;
  }

  if (photoIds.length === 0) {
    return <p className="m-0 text-sm text-[#364153]">写真はありません</p>;
  }

  return (
    <div className="flex max-w-[240px] flex-col gap-2">
      {photoIds.map((photoId) => (
        // 認証付き配信ルートなので next/image の最適化は使わない
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={photoId}
          src={`/api/accident-photos/${photoId}`}
          alt="事故写真"
          className="h-auto w-full rounded"
        />
      ))}
    </div>
  );
}
