import { betterAuth } from "better-auth";
import Database from "better-sqlite3";

const db = new Database("better-auth.db");

export const auth = betterAuth({
  database: db,
  trustedOrigins: ["http://localhost:5173"],
  emailAndPassword: {
    enabled: true,
  },
  user: {
    changeEmail: {
      enabled: true,
    },
  },
});
