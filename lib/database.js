
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "../data");
const DB_FILE = path.join(DATA_DIR, "database.json");

fs.mkdirSync(DATA_DIR, { recursive: true });

function loadDatabase() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, "{}");
    }

    const data = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
    return data && typeof data === "object" && !Array.isArray(data)
      ? data
      : {};
  } catch (error) {
    console.error("Database load error:", error);
    return {};
  }
}

function saveDatabase(data) {
  const tempFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(data, null, 2));
  fs.renameSync(tempFile, DB_FILE);
}

export function getData(key, fallback = null) {
  const data = loadDatabase();
  return data[key] ?? fallback;
}

export function setData(key, value) {
  const data = loadDatabase();
  data[key] = value;
  saveDatabase(data);
  return value;
}

export function deleteData(key) {
  const data = loadDatabase();
  delete data[key];
  saveDatabase(data);
}

export function getAllData() {
  return loadDatabase();
}

export function updateData(key, updater, fallback = {}) {
  const data = loadDatabase();
  const current = data[key] ?? fallback;
  data[key] = updater(current);
  saveDatabase(data);
  return data[key];
}

// OWNER MANAGEMENT
export function getBotOwner() {
  return getData("botOwner", null);
}

export function setBotOwner(owner) {
  if (!owner || !owner.number) {
    throw new Error("A valid owner number is required.");
  }

  const profile = {
    number: String(owner.number).replace(/\D/g, ""),
    name: String(owner.name || "Bot Owner").trim(),
    jid: owner.jid || null
  };

  if (!profile.number) {
    throw new Error("Invalid owner number.");
  }

  setData("botOwner", profile);
  return profile;
}

export function updateBotOwnerName(name) {
  const owner = getBotOwner();

  if (!owner) {
    throw new Error("Bot owner has not been registered.");
  }

  owner.name = String(name).trim();
  setData("botOwner", owner);

  return owner;
}
