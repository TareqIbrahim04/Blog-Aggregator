import { fetchFeed, RSSItem } from "src/aggHandler";
import { db } from "..";
import { feeds } from "../../../schema";
import { users } from "../../../schema";
import { eq, sql } from "drizzle-orm";
import { createPost } from "./posts";

export type Feed = typeof feeds.$inferSelect;
export type User = typeof users.$inferSelect;

export async function createFeed(username: string, name: string, url: string) {
  const id = await db.select({ id: users.id }).from(users).where(eq(users.name, username)); 
  const [feed] = await db
    .insert(feeds)
    .values({ userId: id[0].id, name, url })
    .returning();

  return feed;
}
export async function printFeeds() {
  const rows = await db
    .select({
      feedName: feeds.name,
      feedUrl: feeds.url,
      user_id: feeds.userId,
    })
    .from(feeds);


  if (rows.length === 0) {
    console.log("No feeds found.");
    return;
  }

  for (const row of rows) {
    const user = await db
      .select({ name: users.name })
      .from(users)
      .where(eq(users.id, row.user_id));

    console.log(
      ` - ${row.feedName}\n - URL: ${row.feedUrl}\n - Created by: ${user[0].name}\n`
    );
  }
}


export function printFeed(feed: Feed, user: string) {
  console.log("Feed Created:");
  console.log("ID:", feed.id);
  console.log("Name:", feed.name);
  console.log("URL:", feed.url);
  console.log("User ID:", feed.userId);
  console.log("Created At:", feed.createdAt);
  console.log("Updated At:", feed.updatedAt);
}

export async function markFeedFetched(feedId: string) {
  const now = new Date();

  await db.update(feeds)
    .set({
      lastFetchedAt: now,
      updatedAt: now,
    })
    .where(eq(feeds.id, feedId));
}

export async function getNextFeedToFetch() {
  // Select the next feed to fetch
  const nextFeed = await db
    .select()
    .from(feeds)
    .orderBy(sql`last_fetched_at ASC NULLS FIRST`) 
    .limit(1);

  return nextFeed;
}

export async function scrapeFeeds() {
  const feeds = await getNextFeedToFetch(); // This returns Feed[]

  if (!feeds || feeds.length === 0) {
    console.log("No feeds to fetch.");
    return;
  }

  const feed = feeds[0]; // take the first feed

  console.log(`Fetching feed: ${feed.name} (${feed.url})`);
  await markFeedFetched(feed.id);

  try {
    const feedData = await fetchFeed(feed.url); // RSSFeed

    for (const item of feedData.items) {
      let publishedAt: Date;
      try {
        publishedAt = new Date(item.pubDate);
        if (isNaN(publishedAt.getTime())) publishedAt = new Date();
      } catch {
        publishedAt = new Date();
      }

      await createPost(feed.id, item.title, item.link, item.description, publishedAt);
      console.log(`Saved post: ${item.title}`);
    }

  } catch (err) {
    console.error(`Failed to fetch feed ${feed.name}:`, err);
  }
}