import { setUser } from "./config";
import { createUser, getUser } from "./lib/db/queries/users";

export async function handlerRegister(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  if (args.length === 0) {
    throw new Error("username is required");
  }

  const username = args[0];
  const existingUser = await getUser(username);
  if (existingUser) {
    throw new Error(`User "${username}" already exists`);
  }
  await createUser(username);
  setUser(username);
  console.log(`User "${username}" registered and set as current user.`);
}