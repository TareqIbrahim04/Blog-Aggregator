import { readConfig } from "./config";
import { getUsers } from "./lib/db/queries/users";

export async function handlerUsers(): Promise<void> {
  try {
    const allUsers = await getUsers();
    const currentUser = readConfig().currentUserName; // string like "allan"

    for (const user of allUsers) {
      const isCurrent = user.name === currentUser ? " (current)" : "";
      console.log(`* ${user.name}${isCurrent}`);
    }

    process.exit(0);
  } catch (err) {
    console.error("Failed to list users:", err);
    process.exit(1);
  }
}