"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";
import { ItemWithDetail } from "@/lib/types";
import { photoProxyUrl, sortPhotosByID } from "@/lib/images";
import { ItemCategoryIcon } from "./ItemCategoryIcon";

export function ItemCard({
  item,
  onClick,
}: {
  item: ItemWithDetail;
  onClick: () => void;
}) {
  const isClaimed = item.isClaimed === true;
  const firstPhoto = sortPhotosByID(item.photos).find(
    (photo) => photo.filePath
  );
  const [photoFailed, setPhotoFailed] = useState(false);
  const showPhoto = !!firstPhoto?.filePath && !photoFailed;

  return (
    <div
      onClick={onClick}
      className={`p-4 rounded-3xl flex gap-4 border transition-colors cursor-pointer shadow-sm ${
        isClaimed
          ? "bg-[#18181b] border-zinc-900/80 opacity-60"
          : "bg-[#1c1c1e] border-zinc-800/40 hover:border-zinc-700"
      }`}
    >
      {showPhoto ? (
        <img
          src={photoProxyUrl(firstPhoto.filePath as string)}
          alt={item.name ?? "Item photo"}
          loading="lazy"
          draggable={false}
          onError={() => setPhotoFailed(true)}
          className="w-[72px] h-[72px] rounded-2xl object-cover flex-shrink-0 bg-zinc-800"
        />
      ) : (
        <ItemCategoryIcon category={item.category?.name ?? null} />
      )}
      <div className="flex-1 flex flex-col justify-between min-w-0 py-0.5">
        <div>
          <div className="flex justify-between items-start mb-1">
            <h3
              className={`font-semibold text-[17px] truncate pr-2 ${isClaimed ? "text-zinc-300" : "text-zinc-100"}`}
            >
              {item.name ?? "Untitled item"}
            </h3>
            {isClaimed ? (
              <span className="text-zinc-500 text-[12px] font-medium pt-0.5">
                Claimed
              </span>
            ) : (
              <span className="bg-[#eaf4d9] text-[#4d7c0f] px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide flex-shrink-0">
                Available
              </span>
            )}
          </div>
          <p
            className={`text-[14px] leading-snug line-clamp-2 pr-1 ${isClaimed ? "text-zinc-500" : "text-zinc-400"}`}
          >
            Found in {item.zoneLabel || item.location || "Unknown zone"}
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-zinc-500 text-xs mt-3">
          <MapPin size={13} />
          <span className="truncate">
            {item.zoneLabel || item.location || "Lost & Found"}
          </span>
        </div>
      </div>
    </div>
  );
}
