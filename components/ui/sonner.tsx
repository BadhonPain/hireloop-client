"use client"

import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { Toaster as Sonner, type ToasterProps } from "sonner"

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="dark"
      position="top-right"
      closeButton
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      toastOptions={{
        classNames: {
          toast:
            "group !rounded-2xl !border !border-white/10 !bg-[#0b0b14]/95 !px-4 !py-3.5 !text-white !shadow-2xl !shadow-black/50 !backdrop-blur-xl",
          title: "!text-sm !font-semibold !tracking-tight !text-white",
          description: "!mt-1 !text-xs !leading-5 !text-white/55",
          success: "[&_[data-icon]]:!text-emerald-400",
          error: "[&_[data-icon]]:!text-red-400",
          warning: "[&_[data-icon]]:!text-amber-400",
          info: "[&_[data-icon]]:!text-[#FFA14A]",
          closeButton:
            "!border-white/10 !bg-white/10 !text-white/70 hover:!bg-white/20 hover:!text-white",
          actionButton:
            "!rounded-lg !bg-[#FF8A00] !font-semibold !text-[#160d02] hover:!bg-[#ffa02b]",
          cancelButton: "!rounded-lg !bg-white/10 !text-white/70",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
