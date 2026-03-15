import { readConfig } from "./config";
import { db } from "./lib/db";
import { createFeedFollow } from "./lib/db/queries/feedFollows";
import { User } from "./lib/db/queries/feeds";
import { feeds, users } from "./schema";
import { eq } from "drizzle-orm";

export async function handlerFollow(
    cmdName: string,
    user: User,
  ...args: string[]
): Promise<void> {
  try {
    if (args.length === 0) {
      throw new Error("feed URL is required");
    }
    const feedUrl = args[0];
    const feedId = (
        await db
        .select({ id: feeds.id })
        .from(feeds)
        .where(eq(feeds.url, feedUrl)))[0]?.id;
    const username = readConfig().currentUserName as string;
    const [user] = await db
            .select({ id: users.id })
            .from(users)
            .where(eq(users.name, username));
    if (!user) {
        throw new Error("Current user not found");
    }
    const userId = user.id;  

    let newFeedFollow = await createFeedFollow(userId, feedId);
    console.log(`${username} is now following feed with name: ${newFeedFollow.feedName}`);

    



  } catch (err) {
    console.error("Failed to follow feed:", err);
    process.exit(1);
  }
}