import { formatDateOnly, toDateInputValue } from "./dateUtils"
import type { Prisma } from "./generated/prisma/client"
import type { GameStatusType } from "./generated/zod/inputTypeSchemas/GameStatusSchema"
import { getImageUrl } from "./images.shared"
import { prisma } from "./prisma"
import { Result } from "./utils"
import type { GameInput } from "./schemas/game"

export type ShowcaseGameTag = {
  text: string
  color: string
}

/** The details of a showcase game. */
export type ShowcaseGamesDetails = {
  id: number
  title: string
  releaseDate: string
  difficulty: number
  description: string
  credits: string
  link: string
  status: GameStatusType
  image: string
  tags: ShowcaseGameTag[]
  vgdcApproved: boolean
  web: boolean
  formValues: GameInput
}

const gameInclude = { gameTags: true } satisfies Prisma.GameInclude
type GameWithTags = Prisma.GameGetPayload<{ include: typeof gameInclude }>

/** Formats a game for display and editing. */
function toShowcaseGameDetails(game: GameWithTags): ShowcaseGamesDetails {
  const gameThumbnail = game.thumbnail
    ? getImageUrl(game.thumbnail)
    : "";

  return {
    id: game.id,
    title: game.title,
    releaseDate: formatDateOnly(game.releaseDate),
    difficulty: game.difficulty,
    description: game.description,
    credits: game.credits.toString(),
    link: game.link ?? "",
    status: game.status,
    image: gameThumbnail,
    tags: game.gameTags.map((tag) => ({
      text: tag.text,
      color: tag.color,
    })),
    vgdcApproved: game.hasSeal,
    web: game.isWebPlayable,
    formValues: {
      title: game.title,
      credits: game.credits,
      description: game.description,
      releaseDate: toDateInputValue(game.releaseDate),
      status: game.status,
      difficulty: game.difficulty,
      isWebPlayable: game.isWebPlayable,
      hasSeal: game.hasSeal,
      link: game.link ?? "",
      thumbnail: game.thumbnail ?? "",
      tags: game.gameTags.map((tag) => ({
        text: tag.text,
        color: tag.color,
      })),
    },
  };
}

/**
 * Gets the showcase game details
 * @returns List of showcase games details.
 */
export async function getShowcaseGames(): Promise<Result<ShowcaseGamesDetails[]>> {
  try {
    const gamesList = await prisma.game.findMany({
      include: gameInclude
    });

    if (!gamesList) return { ok: false, error: "Failed to get showcase games" }

    return {
      ok: true,
      data: gamesList.map(toShowcaseGameDetails)
    };
  } catch (error) {
    console.error(error);
    return { ok: false, error: "Internal server error" }
  }
}

/**
 * Gets the games with the VGDC Seal of Approval (featured on the homepage).
 * @returns List of sealed games details.
 */
export async function getSealedGames(): Promise<Result<ShowcaseGamesDetails[]>> {
  try {
    const gamesList = await prisma.game.findMany({
      where: { hasSeal: true },
      include: gameInclude
    });

    return {
      ok: true,
      data: gamesList.map(toShowcaseGameDetails)
    };
  } catch (error) {
    console.error(error);
    return { ok: false, error: "Internal server error" }
  }
}
