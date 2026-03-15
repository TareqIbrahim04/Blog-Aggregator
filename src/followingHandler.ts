import { readConfig } from "./config";
import { db } from "./lib/db";
import { createFeedFollow } from "./lib/db/queries/feedFollows";
import { feedFollows, feeds, users } from "./schema";
import { eq } from "drizzle-orm";

export async function handlerFollowing(): Promise<void> {
  try {
    
    const username = readConfig().currentUserName as string;
    const [user] = await db
            .select({ id: users.id })
            .from(users)
            .where(eq(users.name, username));
    const userId = user.id;
    const followingFeeds = await db
    .select({
      name: feeds.name,})
    .from(feedFollows)
    .innerJoin(feeds, eq(feedFollows.feedId, feeds.id))
    .where(eq(feedFollows.userId, userId));        
    if (followingFeeds.length === 0) {
        console.log(`${username} is not following any feeds.`);
    }else{
        console.log(
            `${username} is following the following feeds: 
            ${followingFeeds.map((feed) => feed.name).join("\n - ")}`
        );
    }
    
  } catch (err) {
    console.error("Failed to get the following feeds:", err);
    process.exit(1);
  }
}