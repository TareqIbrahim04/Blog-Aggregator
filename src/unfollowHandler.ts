import { readConfig } from "./config";
import { db } from "./lib/db";
import { createFeedFollow } from "./lib/db/queries/feedFollows";
import { User } from "./lib/db/queries/feeds";
import { feedFollows, feeds, users } from "./schema";
import { and, eq } from "drizzle-orm";

export async function handlerUnfollow(
    cmdName: string,
    user: User,
  ...args: string[]
): Promise<void> {
  try {
    if (args.length === 0) {
        throw new Error("feed URL is required");
    }
    const feedUrl = args[0];
    const feedId = await db.select({ id: feeds.id })
        .from(feeds)
        .where(eq(feeds.url, feedUrl))
        .then(rows => rows[0]?.id);
    const userId = user.id;

    await db.delete(feedFollows)
            .where(
                and(
                    eq(feedFollows.feedId, feedId),
                    eq(feedFollows.userId, userId)
                )
            );
    console.log(`${user.name} has unfollowed feed with URL: ${feedUrl}`);
        
  } catch (err) {
    console.error("Failed to unfollow feed:", err);
    process.exit(1);
  }
}