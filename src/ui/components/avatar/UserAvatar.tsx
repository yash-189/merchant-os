"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface UserAvatarProps {
  name: string;
  seed?: string;
  className?: string;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function UserAvatar({ name, seed, className }: UserAvatarProps) {
  const [failed, setFailed] = useState(false);
  const avatarKey = (seed ?? name).trim().toLowerCase();
  const src = `https://i.pravatar.cc/150?u=${encodeURIComponent(avatarKey)}`;

  if (failed) {
    return (
      <span
        className={cn(
          "flex size-6 shrink-0 items-center justify-center rounded-full bg-byewind-purple font-medium text-[10px] text-neutral-900",
          className,
        )}
      >
        {getInitials(name)}
      </span>
    );
  }

  return (
    <Image
      src={src}
      alt={name}
      width={24}
      height={24}
      unoptimized
      onError={() => setFailed(true)}
      className={cn("size-6 shrink-0 rounded-full object-cover", className)}
    />
  );
}
