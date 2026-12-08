import { z } from "zod"

export const JOB_CATEGORIES = [
  "Engineering",
  "Design",
  "Product",
  "Marketing",
  "Sales",
  "Customer Support",
  "Finance",
  "Human Resources",
  "Operations",
  "Data & Analytics",
  "Other",
] as const

export type JobCategory = (typeof JOB_CATEGORIES)[number]

export const JOB_TYPE_VALUES = [
  "full-time",
  "part-time",
  "remote",
  "contract",
  "internship",
] as const

export type JobType = (typeof JOB_TYPE_VALUES)[number]

export const jobTypeLabels: Record<JobType, string> = {
  "full-time": "Full-time",
  "part-time": "Part-time",
  remote: "Remote",
  contract: "Contract",
  internship: "Internship",
}

export const JOB_TYPE_OPTIONS = JOB_TYPE_VALUES.map((value) => ({
  value,
  label: jobTypeLabels[value],
}))

export const CURRENCIES = ["USD", "EUR", "GBP", "CAD", "AUD", "INR"] as const

export type Currency = (typeof CURRENCIES)[number]

export const JOB_STATUSES = ["active", "draft", "closed"] as const

export type JobStatus = (typeof JOB_STATUSES)[number]

export const jobStatusLabels: Record<JobStatus, string> = {
  active: "Active",
  draft: "Draft",
  closed: "Closed",
}

export function isJobStatus(value: unknown): value is JobStatus {
  return (
    typeof value === "string" &&
    (JOB_STATUSES as readonly string[]).includes(value)
  )
}

export const JOB_SORT_VALUES = [
  "newest",
  "oldest",
  "salary-high",
  "salary-low",
  "title",
] as const

export type JobSort = (typeof JOB_SORT_VALUES)[number]

export const jobSortLabels: Record<JobSort, string> = {
  newest: "Newest first",
  oldest: "Oldest first",
  "salary-high": "Salary: high to low",
  "salary-low": "Salary: low to high",
  title: "Job title A–Z",
}

export const RECRUITER_PLANS = {
  free: { label: "Free", activeJobLimit: 3 },
  growth: { label: "Growth", activeJobLimit: 10 },
  enterprise: { label: "Enterprise", activeJobLimit: 50 },
} as const

export type RecruiterPlan = keyof typeof RECRUITER_PLANS

export function isRecruiterPlan(value: unknown): value is RecruiterPlan {
  return typeof value === "string" && value in RECRUITER_PLANS
}

export type CompanyStatus = "pending" | "approved" | "rejected" | "unknown"

export type RecruiterCompany = {
  id: string
  name: string
  industry: string | null
  location: string | null
  logo: string | null
  status: CompanyStatus
}

export type RecruiterWorkspace = {
  plan: RecruiterPlan
  planLabel: string
  activeJobLimit: number
  activeJobCount: number
  totalJobCount: number
  company: RecruiterCompany | null
}

export const SEEKER_PLANS = {
  free: { label: "Free", monthlyApplicationLimit: 3 },
  pro: { label: "Pro", monthlyApplicationLimit: 30 },
  premium: { label: "Premium", monthlyApplicationLimit: null },
} as const

export type SeekerPlan = keyof typeof SEEKER_PLANS

export function isSeekerPlan(value: unknown): value is SeekerPlan {
  return typeof value === "string" && value in SEEKER_PLANS
}

export type SeekerPlanUsage = {
  plan: SeekerPlan
  planLabel: string
  applicationLimit: number | null
  applicationsUsed: number
  applicationsRemaining: number | null
}

export type JobLocation = {
  city: string
  country: string
  remote: boolean
}

export type JobSalary = {
  min: number | null
  max: number | null
  currency: Currency
}

export type RecruiterJob = {
  id: string
  title: string
  category: string
  type: JobType
  status: JobStatus
  applicantsCount: number
  createdAt: string
  deadline: string | null
  location: JobLocation
  salary: JobSalary | null
  companyName: string | null
  responsibilities: string
  requirements: string
  benefits: string | null
}

export type PublicCompany = {
  id: string | null
  name: string
  industry: string | null
  location: string | null
  logo: string | null
  website: string | null
  employeeCount: string | null
  description: string | null
  status: CompanyStatus
}

export type PublicJob = {
  id: string
  title: string
  category: string
  type: JobType
  status: JobStatus
  applicantsCount: number
  createdAt: string
  deadline: string | null
  isExpired: boolean
  location: JobLocation
  salary: JobSalary | null
  companyName: string | null
  company: PublicCompany | null
  responsibilities: string
  requirements: string
  benefits: string | null
}

export type PublicJobFacet = {
  value: string
  count: number
}

export type PublicJobFacets = {
  total: number
  remoteCount: number
  categories: PublicJobFacet[]
  types: PublicJobFacet[]
  locations: PublicJobFacet[]
}

export type PublicJobStats = {
  activeJobs: number
  companies: number
  seekers: number
}

export type PublicJobsResponse = {
  jobs: PublicJob[]
  total: number
  page: number
  pageSize: number
  totalPages: number
  facets: PublicJobFacets
  stats: PublicJobStats
}

export type PublicJobDetailResponse = {
  job: PublicJob
  similarJobs: PublicJob[]
}

export const APPLICATION_STATUSES = [
  "applied",
  "under-review",
  "shortlisted",
  "rejected",
  "offered",
] as const

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number]

export function isApplicationStatus(value: unknown): value is ApplicationStatus {
  return (
    typeof value === "string" &&
    (APPLICATION_STATUSES as readonly string[]).includes(value)
  )
}

export const applicationStatusLabels: Record<ApplicationStatus, string> = {
  applied: "Applied",
  "under-review": "Under review",
  shortlisted: "Shortlisted",
  rejected: "Rejected",
  offered: "Offered",
}

export type JobApplicationSummary = {
  id: string
  status: ApplicationStatus
  createdAt: string | null
  updatedAt: string | null
}

export type JobSeekerApplication = {
  id: string
  jobId: string
  jobTitle: string
  companyName: string | null
  status: ApplicationStatus
  coverLetter: string | null
  createdAt: string | null
  updatedAt: string | null
  job: PublicJob | null
}

export type JobSeekerApplicationsResponse = {
  applications: JobSeekerApplication[]
  total: number
  plan: SeekerPlan
  planLabel: string
  applicationLimit: number | null
  applicationsUsed: number
  applicationsRemaining: number | null
}

export type RecruiterApplicant = {
  id: string
  seekerId: string
  name: string
  email: string | null
  coverLetter: string | null
  status: ApplicationStatus
  createdAt: string | null
  updatedAt: string | null
}

export type RecruiterApplicantsResponse = {
  jobId: string
  jobTitle: string
  total: number
  applicants: RecruiterApplicant[]
}

export type ApplyToJobResponse = {
  applicationId: string
  status: ApplicationStatus
  message: string
}

export type JobFormState = {
  status: "idle" | "success" | "error"
  message?: string
  fieldErrors?: Record<string, string[] | undefined>
  jobId?: string
  jobStatus?: JobStatus
}

export const initialJobFormState: JobFormState = {
  status: "idle",
}

export const jobFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, { error: "Job title must be at least 3 characters" })
      .max(120, { error: "Job title must be 120 characters or fewer" }),
    category: z.enum(JOB_CATEGORIES, {
      error: "Choose a job category",
    }),
    type: z.enum(JOB_TYPE_VALUES, {
      error: "Choose a job type",
    }),
    city: z.string().trim().max(80, {
      error: "City must be 80 characters or fewer",
    }),
    country: z.string().trim().max(80, {
      error: "Country must be 80 characters or fewer",
    }),
    isRemote: z.boolean(),
    salaryMin: z
      .number({ error: "Minimum salary must be a number" })
      .int({ error: "Minimum salary must be a whole number" })
      .min(0, { error: "Minimum salary cannot be negative" })
      .optional(),
    salaryMax: z
      .number({ error: "Maximum salary must be a number" })
      .int({ error: "Maximum salary must be a whole number" })
      .min(0, { error: "Maximum salary cannot be negative" })
      .optional(),
    currency: z.enum(CURRENCIES, {
      error: "Choose a currency",
    }),
    deadline: z.date({ error: "Choose an application deadline" }),
    responsibilities: z
      .string()
      .trim()
      .min(20, {
        error: "Describe the responsibilities in at least 20 characters",
      })
      .max(5000, {
        error: "Responsibilities must be 5000 characters or fewer",
      }),
    requirements: z
      .string()
      .trim()
      .min(20, {
        error: "Describe the requirements in at least 20 characters",
      })
      .max(5000, {
        error: "Requirements must be 5000 characters or fewer",
      }),
    benefits: z.string().trim().max(3000, {
      error: "Benefits must be 3000 characters or fewer",
    }),
    status: z.enum(["active", "draft"]),
    companyName: z.string().trim().max(120, {
      error: "Company name must be 120 characters or fewer",
    }),
  })
  .superRefine((data, ctx) => {
    if (!data.isRemote) {
      if (!data.city) {
        ctx.addIssue({
          code: "custom",
          path: ["city"],
          message: "Add a city or mark this role as remote",
        })
      }

      if (!data.country) {
        ctx.addIssue({
          code: "custom",
          path: ["country"],
          message: "Add a country or mark this role as remote",
        })
      }
    }

    const hasMin = data.salaryMin !== undefined
    const hasMax = data.salaryMax !== undefined

    if (hasMin !== hasMax) {
      ctx.addIssue({
        code: "custom",
        path: [hasMin ? "salaryMax" : "salaryMin"],
        message: "Add both a minimum and maximum salary, or leave both empty",
      })
    }

    if (hasMin && hasMax && data.salaryMax! < data.salaryMin!) {
      ctx.addIssue({
        code: "custom",
        path: ["salaryMax"],
        message: "Maximum salary must be at least the minimum salary",
      })
    }

    const now = new Date()
    const startOfToday = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
    )

    if (data.deadline.getTime() < startOfToday.getTime()) {
      ctx.addIssue({
        code: "custom",
        path: ["deadline"],
        message: "Choose an application deadline today or later",
      })
    }
  })

export type JobFormData = z.infer<typeof jobFormSchema>
