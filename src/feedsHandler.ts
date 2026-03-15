import { printFeeds } from "./lib/db/queries/feeds";

export async function handlerFeeds(): Promise<void>{
  await printFeeds();
}