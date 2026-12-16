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

    return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
  } catch (error) {
    console.error("Database load error:", error);
    return {};
  }
}

function saveDatabase(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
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
