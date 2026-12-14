import { NextAuthOptions, ISODateString } from "next-auth"
import DiscordProvider from "next-auth/providers/discord"
import type {
  GetServerSidePropsContext,
  NextApiRequest,
  NextApiResponse,
} from "next"
import { getServerSession } from "next-auth"
import { prisma } from "./prisma"
import { createUser } from "./user"

export type UserRole = "member" | "officer"

export type DiscordUser = {
  id: string
  username: string
  avatar: string
  discriminator: string
  globalName: string | null
  serverName: string | null
}

export type AuthUser = {
  name: string | null
  email: string | null
  image: string | null
  role: UserRole,
  id: number | null,
}

declare module "next-auth" {
  interface Session {
    user: AuthUser,
    discordUser: DiscordUser,
    expires: ISODateString
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    discordUser: DiscordUser
    role: UserRole
  }
}

export const authOptions: NextAuthOptions = {
  providers: [
    DiscordProvider({
      clientId: process.env.DISCORD_CLIENT_ID!,
      clientSecret: process.env.DISCORD_CLIENT_SECRET!,
      authorization: {
        params: {
          scope: "identify email guilds.members.read",
        },
      },
      issuer: "https://discord.com",
    }),
  ],
  callbacks: {
    async signIn({ account }) {
      try {
        if (account && account.access_token) {
          const GUILD_MEMBER_URL = `https://discord.com/api/users/@me/guilds/${process.env.DISCORD_GUILD_ID!}/member`
          const response = await fetch(GUILD_MEMBER_URL, {
            headers: {
              "Authorization": `Bearer ${account.access_token!}`,
            }
          })
          const guildMemberInfo = await response.json()
          return guildMemberInfo.code != 10004
        }
      } catch (_) { }

      return false
    },
    async jwt({ token, account }) {
      try {
        if (account && account.access_token) {
          const USER_URL = "https://discord.com/api/users/@me"
          const userResponse = await fetch(USER_URL, {
            headers: {
              "Authorization": `Bearer ${account.access_token!}`,
            }
          })
          const userResponseJSON = await userResponse.json()
          token.discordUser = { globalName: userResponseJSON.global_name, ...userResponseJSON }

          const GUILD_MEMBER_URL = `https://discord.com/api/users/@me/guilds/${process.env.DISCORD_GUILD_ID!}/member`
          const guildResponse = await fetch(GUILD_MEMBER_URL, {
            headers: {
              "Authorization": `Bearer ${account.access_token!}`,
            }
          })
          const guildMemberInfo = await guildResponse.json()
          const roles = guildMemberInfo.roles as string[]
          if (roles.includes(process.env.DISCORD_OFFICER_ROLE_ID!)) {
            token.role = "officer"
          } else {
            token.role = "member"
          }

          if (guildMemberInfo.nick) {
            token.discordUser.serverName = guildMemberInfo.nick
          }
        }
      } finally { return token }
    },
    async session({ session, token }) {
      session.discordUser = token.discordUser

      if (session.user) {
        const role = token.role
        session.user.role = role

        // Load user.id with database id
        const userRow = await prisma.user.findUnique({
          where: { discordID: token.discordUser.id }
        })
        if (userRow) {
          session.user.id = userRow.id
        } else if (role === "officer") {
          // Create new user
          const newUser = await createUser(session.discordUser, "officer")
          session.user.id = newUser.id
        } else {
          session.user.id = null
        }
      }

      return session
    },
  },
  pages: {
    signIn: "/",
    error: "/",
  }
}

// Use it in server contexts
export function auth(
  ...args:
    | [GetServerSidePropsContext["req"], GetServerSidePropsContext["res"]]
    | [NextApiRequest, NextApiResponse]
    | []
) {
  return getServerSession(...args, authOptions)
}
