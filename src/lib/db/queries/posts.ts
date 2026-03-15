import { db } from "../../db"; 
import { feedFollows, posts } from "../../../schema"; 
import { eq, sql } from "drizzle-orm";

export async function createPost(
  feedId: string,
  title: string,
  url: string,
  description: string,
  publishedAt: Date
) {
  const [newPost] = await db.insert(posts)
    .values({
      feedId,
      title,
      url,
      description,
      publishedAt,
    })
    .onConflictDoNothing() // skip duplicates by URL
    .returning();

  return newPost;
}

export async function getPostsForUser(userId: string, limit: number = 20) {
  const results = await db
    .select({
      postId: posts.id,
      title: posts.title,
      url: posts.url,
      description: posts.description,
      publishedAt: posts.publishedAt,
      feedId: posts.feedId,
    })
    .from(posts)
    .innerJoin(feedFollows, eq(posts.feedId, feedFollows.feedId))
    .where(eq(feedFollows.userId, userId))
    .orderBy(sql`posts.created_at DESC`)
    .limit(limit);

  return results;
}