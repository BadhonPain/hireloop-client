import { betterAuth } from "better-auth"
import { MongoClient } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"
import * as z from "zod"
import { admin } from "better-auth/plugins"

import { SIGN_UP_ROLES, USER_ROLES } from "@/lib/roles"

const client = new MongoClient(process.env.BETTER_AUTH_DB_URI as string)
const db = client.db("hireloop-db")

export const auth = betterAuth({
  user: {
    additionalFields: {
      role: {
        type: [...USER_ROLES],
        required: true,
        defaultValue: "seeker",
        input: true,
        validator: {
          input: z.enum(SIGN_UP_ROLES),
        },
      },
    },
  },
  emailAndPassword: {
    enabled: true,
  },
  baseURL: process.env.BETTER_AUTH_URL,
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },

  plugins: [
    admin()
  ],

  database: mongodbAdapter(db, {
    client,
  }),
})
