import { redirect } from "next/navigation"

export default async function BrowseJobsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const params = await searchParams
  const urlSearch = new URLSearchParams()

  for (const [key, value] of Object.entries(params)) {
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item !== undefined) {
          urlSearch.append(key, item)
        }
      }
      continue
    }

    if (value !== undefined) {
      urlSearch.set(key, value)
    }
  }

  const query = urlSearch.toString()

  redirect(query ? `/jobs?${query}` : "/jobs")
}
