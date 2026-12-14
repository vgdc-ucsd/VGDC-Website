"use server"

import { prisma } from "./prisma";
import { DiscordUser, UserRole } from "./auth"
import { Prisma, Role } from "./generated/prisma/client";

export async function createUser(discordUser: DiscordUser, role: UserRole) {
  return await prisma.user.create({
    data: {
      name: discordUser.serverName ?? discordUser.globalName ?? discordUser.username,
      role: role.toUpperCase() as Role,
      discordID: discordUser.id,
    } satisfies Prisma.UserCreateInput,
  })
}
