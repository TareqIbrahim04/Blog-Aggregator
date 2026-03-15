import { XMLParser } from "fast-xml-parser";
import { scrapeFeeds } from "./lib/db/queries/feeds";


export type RSSItem = {
  title: string;
  link: string;
  description: string;
  pubDate: string;
};

export type RSSFeed = {
  title: string;
  link: string;
  description: string;
  items: RSSItem[];
};

export async function fetchFeed(feedURL: string): Promise<RSSFeed> {

  const response = await fetch(feedURL, { headers: { "User-Agent": "gator" } });
  if (!response.ok) throw new Error(`Failed to fetch feed: ${response.statusText}`);
  const xmlText = await response.text();

 
  const parser = new XMLParser();
  const parsed = parser.parse(xmlText);


  if (!parsed.rss || !parsed.rss.channel) throw new Error("Invalid RSS feed: missing channel");
  const channel = parsed.rss.channel;


  const { title, link, description } = channel;
  if (!title || !link || !description) throw new Error("Missing channel metadata");

 
  let itemsArray: any[] = [];
  if (channel.item) itemsArray = Array.isArray(channel.item) ? channel.item : [channel.item];

  const items: RSSItem[] = itemsArray
    .map((item) => {
      if (!item.title || !item.link || !item.description || !item.pubDate) return null;
      return {
        title: item.title,
        link: item.link,
        description: item.description,
        pubDate: item.pubDate,
      };
    })
    .filter(Boolean) as RSSItem[];

 
  return { title, link, description, items };
}


export async function handlerAgg(cmdName: string, ...args: string[]) {
  const durationStr = args[0]; 
  if (!durationStr) {
    throw new Error("You must provide a duration, e.g., 10s, 1m, 1h");
  }

  const timeBetweenRequests = parseDuration(durationStr);
  console.log(`Collecting feeds every ${durationStr}`);

  await scrapeFeeds().catch(console.error);

  const interval = setInterval(() => {
    scrapeFeeds().catch(console.error);
  }, timeBetweenRequests);

  await new Promise<void>((resolve) => {
    process.on("SIGINT", () => {
      console.log("Shutting down feed aggregator...");
      clearInterval(interval);
      resolve();
    });
  });
}
export function handleError(err: unknown) {
  console.error("Error scraping feeds:", err);
}

export function parseDuration(durationStr: string): number {
  if (typeof durationStr !== "string") {
    throw new Error("Duration must be a string, e.g., '10s', '1m'");
  }

  const regex = /^(\d+)(ms|s|m|h)$/;
  const match = durationStr.match(regex);

  if (!match) {
    throw new Error(
      "Invalid duration format. Use numbers with units: ms, s, m, or h"
    );
  }

  const [, valueStr, unit] = match;
  const value = parseInt(valueStr, 10);

  switch (unit) {
    case "ms":
      return value;
    case "s":
      return value * 1000;
    case "m":
      return value * 60 * 1000;
    case "h":
      return value * 60 * 60 * 1000;
    default:
      throw new Error(`Unknown time unit: ${unit}`);
  }
}