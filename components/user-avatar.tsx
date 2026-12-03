"use client"

import { useState } from "react"
import Image from "next/image"

import { cn } from "@/lib/utils"

type UserAvatarProps = {
  name?: string | null
  email?: string | null
  image?: string | null
  className?: string
}

function getInitials(name?: string | null, email?: string | null) {
  const source = name?.trim() || email?.trim() || ""

  if (!source) {
    return "?"
  }

  const parts = source.split(/\s+/).filter(Boolean)

  if (parts.length > 1) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
  }

  return source.slice(0, 2).toUpperCase()
}

export function UserAvatar({ name, email, image, className }: UserAvatarProps) {
  const [failedImage, setFailedImage] = useState<string | null>(null)
  const label = name?.trim() || email?.trim() || "User"
  const imageUrl = image?.trim() || null
  const showImage = Boolean(imageUrl) && failedImage !== imageUrl

  return (
    <span
      className={cn(
        "relative inline-flex size-9 shrink-0 overflow-hidden rounded-full bg-white/10 ring-1 ring-white/15",
        className
      )}
    >
      {showImage ? (
        <Image
          src={imageUrl as string}
          alt={label}
          fill
          sizes="40px"
          className="object-cover"
          onError={() => setFailedImage(imageUrl)}
        />
      ) : (
        <span
          aria-hidden="true"
          className="grid size-full place-items-center bg-gradient-to-br from-[#FFB15C] via-[#FF8A00] to-[#FF5C00] text-xs font-bold tracking-wide text-[#160d02]"
        >
          {getInitials(name, email)}
        </span>
      )}
    </span>
  )
}
