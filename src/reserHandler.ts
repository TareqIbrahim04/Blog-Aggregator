import { deleteAllUsers } from "./lib/db/queries/users";

export async function handlerReset(): Promise<void> {
  try {
    await deleteAllUsers();
    console.log("Database reset successful. All users deleted.");
    process.exit(0); // success
  } catch (err) {
    console.error("Failed to reset database:", err);
    process.exit(1); // failure
  }
}