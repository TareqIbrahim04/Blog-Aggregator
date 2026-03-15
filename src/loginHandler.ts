// loginHandler.ts
import { get } from "node:http";    
import { setUser } from "./config";
import { getUser } from "./lib/db/queries/users";



export async function handlerLogin(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  if (args.length === 0) {
    throw new Error("username is required");
  }
  const name = await getUser(args[0]);
  if (!name) {
    console.log(`User "${args[0]}" not found`);
    process.exit(1);
  }
  const username = args[0];
  setUser(username);
  console.log(`Current user set to "${username}"`);
}