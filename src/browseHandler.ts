import { UserCommandHandler } from "./middleware";
import { getPostsForUser } from "./lib/db/queries/posts";

export const handlerBrowse: UserCommandHandler = async (
  cmdName,
  user,
  ...args
) => {
  let limit = 2;
  if (args[0]) {
    const parsed = parseInt(args[0]);
    if (!isNaN(parsed) && parsed > 0) limit = parsed;
  }

  const posts = await getPostsForUser(user.id, limit);

  if (posts.length === 0) {
    console.log("No posts found for your feeds.");
    return;
  }

  console.log(`Showing latest ${posts.length} posts for ${user.name}:\n`);
  posts.forEach((post, index) => {
    console.log(`${index + 1}. ${post.title}`);
    console.log(`URL: ${post.url}`);
    console.log(`Published: ${post.publishedAt.toISOString()}`);
    console.log(`Description: ${post.description}`);
    console.log("");
  });
};