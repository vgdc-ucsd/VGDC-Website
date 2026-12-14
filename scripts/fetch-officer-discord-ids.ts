#!/usr/bin/env tsx

/**
 * Prints the Discord user IDs of every member of the DISCORD_GUILD_ID server
 * who has the DISCORD_OFFICER_ROLE_ID role, one per line.
 *
 * Requires a bot token (DISCORD_BOT_TOKEN) for a bot that is in the server and
 * has the "Server Members Intent" enabled in the Discord developer portal.
 *
 * Flags:
 *   --json  Print a JSON array of { id, username, nickname } instead of bare IDs
 */

const DISCORD_API = 'https://discord.com/api/v10';
const PAGE_SIZE = 1000; // Discord's maximum for the list-members endpoint

type GuildMember = {
  user?: { id: string; username: string; global_name?: string | null; bot?: boolean };
  nick?: string | null;
  roles: string[];
};

const asJson = process.argv.includes('--json');

const guildId = process.env.DISCORD_GUILD_ID;
const roleId = process.env.DISCORD_OFFICER_ROLE_ID;
const botToken = process.env.DISCORD_BOT_TOKEN;

async function discordGet<T>(path: string): Promise<T> {
  for (;;) {
    const res = await fetch(`${DISCORD_API}${path}`, {
      headers: { Authorization: `Bot ${botToken}` },
    });

    if (res.status === 429) {
      const body = (await res.json()) as { retry_after?: number };
      const waitMs = Math.ceil((body.retry_after ?? 1) * 1000);
      console.error(`Rate limited, retrying in ${waitMs}ms...`);
      await new Promise((resolve) => setTimeout(resolve, waitMs));
      continue;
    }

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Discord API ${res.status} for ${path}: ${text}`);
    }

    return (await res.json()) as T;
  }
}

async function fetchAllMembers(): Promise<GuildMember[]> {
  const members: GuildMember[] = [];
  let after = '0';

  for (;;) {
    const page = await discordGet<GuildMember[]>(
      `/guilds/${guildId}/members?limit=${PAGE_SIZE}&after=${after}`,
    );
    members.push(...page);
    if (page.length < PAGE_SIZE) break;
    after = page[page.length - 1].user!.id;
  }

  return members;
}

async function main() {
  const missing = [
    !guildId && 'DISCORD_GUILD_ID',
    !roleId && 'DISCORD_OFFICER_ROLE_ID',
    !botToken && 'DISCORD_BOT_TOKEN',
  ].filter(Boolean);
  if (missing.length > 0) {
    console.error(`Missing environment variables: ${missing.join(', ')}`);
    process.exit(1);
  }

  const members = await fetchAllMembers();
  const officers = members.filter((m) => m.user && !m.user.bot && m.roles.includes(roleId!));

  console.error(`Found ${officers.length} officer(s) out of ${members.length} member(s).`);

  if (asJson) {
    const rows = officers.map((m) => ({
      id: m.user!.id,
      username: m.user!.username,
      nickname: m.nick ?? m.user!.global_name ?? null,
    }));
    console.log(JSON.stringify(rows, null, 2));
  } else {
    for (const m of officers) console.log(m.user!.id);
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
