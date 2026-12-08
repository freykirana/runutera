import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { admin } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "./prisma";

// cookieCache sengaja tidak dinyalakan: sesi yang dicabut harus langsung tidak berlaku
export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: { enabled: true, disableSignUp: true },
  plugins: [admin(), nextCookies()], // nextCookies harus paling akhir
});
