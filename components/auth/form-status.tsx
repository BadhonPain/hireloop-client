import { cn } from "@/lib/utils"

type FormStatusProps = {
  type: "success" | "error"
  message: string
}

export function FormStatus({ type, message }: FormStatusProps) {
  return (
    <div
      role={type === "error" ? "alert" : "status"}
      aria-live="polite"
      className={cn(
        "rounded-xl border px-3 py-2 text-sm",
        type === "success"
          ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-200"
          : "border-red-400/20 bg-red-400/10 text-red-200"
      )}
    >
      {message}
    </div>
  )
}
