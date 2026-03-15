import { registerCommand, runCommand, CommandsRegistry} from "./commands";
import { handlerLogin } from "./loginHandler";
import { handlerRegister } from "./registerHandler";
import { handlerReset } from "./reserHandler";
import { handlerUsers } from "./usersHandler";
import { handlerAgg } from "./aggHandler";
import { handlerAddFeed } from "./addFeedHandler";
import { handlerFeeds } from "./feedsHandler";
import { handlerFollowing } from "./followingHandler";
import { handlerFollow } from "./followHandler";
import { middlewareLoggedIn } from "./middleware";
import { handlerUnfollow } from "./unfollowHandler";
import { handlerBrowse } from "./browseHandler";

async function main() {
  const registry: CommandsRegistry = {};
  registerCommand(registry, "login", handlerLogin);
  registerCommand(registry, "register", handlerRegister);
  registerCommand(registry, "reset",handlerReset);
  registerCommand(registry, "users",middlewareLoggedIn(handlerUsers));
  registerCommand(registry, "agg", handlerAgg);
  registerCommand(registry, "addfeed", middlewareLoggedIn(handlerAddFeed));
  registerCommand(registry, "feeds", middlewareLoggedIn(handlerFeeds));
  registerCommand(registry, "follow", middlewareLoggedIn(handlerFollow));
  registerCommand(registry, "following", middlewareLoggedIn(handlerFollowing));
  registerCommand(registry, "unfollow", middlewareLoggedIn(handlerUnfollow));
  registerCommand(registry,"browse",middlewareLoggedIn(handlerBrowse));
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.error("Error: not enough arguments provided.");
    process.exit(1);
  }

  const cmdName = args[0];
  const cmdArgs = args.slice(1);

  try {
    await runCommand(registry, cmdName, ...cmdArgs);
    process.exit(0);
  } catch (err) {
    console.error("Error running command:", err);
    process.exit(1);
  }
}

main();