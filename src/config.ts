import fs from "fs";
import os from "os";
import path from "path";

export type Config = {
  dbUrl: string;
  currentUserName?: string;
};

const CONFIG_FILE = path.join(os.homedir(), ".gatorconfig.json");

type RawConfig = {
  db_url: string;
  current_user_name?: string;
};

export function readConfig(): Config {
  const file = fs.readFileSync(CONFIG_FILE, "utf-8");
  const raw: RawConfig = JSON.parse(file);

  return {
    dbUrl: raw.db_url,
    currentUserName: raw.current_user_name,
  };
}

export function setUser(username: string): void {
  const config = readConfig();

  const raw: RawConfig = {
    db_url: config.dbUrl,
    current_user_name: username,
  };

  fs.writeFileSync(CONFIG_FILE, JSON.stringify(raw, null, 2));
}
