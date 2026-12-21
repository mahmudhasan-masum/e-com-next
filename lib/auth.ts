import { betterAuth } from "better-auth";
import { Pool } from "pg";
import { admin } from "better-auth/plugins";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  options: "-c search_path=better_auth",
});

export const auth = betterAuth({
  database: pool,

  baseURL: {
    allowedHosts: [
      "localhost:3000",
      "e-com-next-brown.vercel.app",
      "e-com-next-*.vercel.app",
    ],
    protocol: "auto",
    fallback: "https://e-com-next-brown.vercel.app",
  },

  secret: process.env.BETTER_AUTH_SECRET,

  emailAndPassword: {
    enabled: true,
  },

  plugins: [
    admin({
      defaultRole: "user",
      adminRoles: ["admin"],
    }),
  ],
});