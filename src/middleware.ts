import { User } from "./lib/db/queries/feeds";
import { CommandHandler } from "./commands";
import { readConfig } from "./config";
import { db } from "./lib/db";
import { users } from "./schema";
import { eq } from "drizzle-orm";
import { getUser } from "./lib/db/queries/users";

export type UserCommandHandler =
 (
  cmdName: string,
  user: User,
  ...args: string[]
) => Promise<void>;

export function middlewareLoggedIn(
  handler: UserCommandHandler
): CommandHandler {
  return async (cmdName: string, ...args: string[]) => {
    const { currentUserName } = readConfig();

    if (!currentUserName) {
      throw new Error("No user is currently logged in");
    }
    const user = await getUser(currentUserName);
    if (!user) {
      throw new Error(`User ${currentUserName} not found`);
    }
    await handler(cmdName, user, ...args);
  };
}
