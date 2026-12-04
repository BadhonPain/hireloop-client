"use client"

import { Loader2, TriangleAlert } from "lucide-react"
import { cn } from "cn"

import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

type ConfirmDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  pending?: boolean
  tone?: "default" | "destructive"
  onConfirm: () => void
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  pending = false,
  tone = "default",
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => onOpenChange(nextOpen)}
    >
      <AlertDialogPortal>
        <AlertDialogOverlay />
        <AlertDialogContent>
          <div className="flex items-start gap-3">
            <span
              className={cn(
                "grid size-10 shrink-0 place-items-center rounded-full",
                tone === "destructive"
                  ? "bg-destructive/10 text-destructive"
                  : "bg-[#FFA14A]/15 text-[#C86A12] dark:text-[#FFB15C]"
              )}
            >
              <TriangleAlert className="size-5" />
            </span>
            <AlertDialogHeader className="min-w-0">
              <AlertDialogTitle className="text-base">{title}</AlertDialogTitle>
              <AlertDialogDescription>{description}</AlertDialogDescription>
            </AlertDialogHeader>
          </div>

          <AlertDialogFooter className="mt-2">
            <AlertDialogClose
              render={<Button variant="ghost" disabled={pending} />}
            >
              {cancelLabel}
            </AlertDialogClose>
            <Button
              variant="default"
              className={cn(
                tone === "destructive" &&
                  "bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/30"
              )}
              onClick={onConfirm}
              disabled={pending}
            >
              {pending && <Loader2 className="animate-spin" />}
              {confirmLabel}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialogPortal>
    </AlertDialog>
  )
}
