import { readConfig } from "./config";
import { createFeed, User } from "./lib/db/queries/feeds";
import { printFeed } from "./lib/db/queries/feeds";
import { db } from "./lib/db";
import { feeds, users } from "./schema";
import { eq } from "drizzle-orm";
import { createFeedFollow } from "./lib/db/queries/feedFollows";

export async function handlerAddFeed(
  cmdName: string,
  user: User,
  ...args: string[]
) {
  const [name, url] = args;

  if (!name || !url) {
    console.error(`Usage: ${cmdName} <name> <url>`);
    process.exit(1);
  }
  const currentUser = readConfig().currentUserName as string;

  const feed = await createFeed(currentUser, name, url);
  /*const feedId = (
          await db
          .select({ id: feeds.id })
          .from(feeds)
          .where(eq(feeds.url, url)))[0]?.id;
  const username = readConfig().currentUserName as string;
  const [user] = await db
              .select({ id: users.id })
              .from(users)
              .where(eq(users.name, username));
  if (!user) {
      throw new Error("Current user not found");
  }
  const userId = user.id; 
*/
  const feedId = feed.id;
  const userId = feed.userId;
  const username = readConfig().currentUserName as string;
  let newFeedFollow = await createFeedFollow(userId, feedId);
  console.log(`${username} is now following feed with name: ${newFeedFollow.feedName}`);

  printFeed(feed, currentUser);
}