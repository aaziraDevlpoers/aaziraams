const fs = require('fs');
const path = require('path');

const STORAGE_PATH = path.join(__dirname, '..', '..', 'uploads', 'user_notification_reads.json');

function loadStorage() {
  try {
    if (fs.existsSync(STORAGE_PATH)) {
      const data = fs.readFileSync(STORAGE_PATH, 'utf8');
      return JSON.parse(data);
    }
  } catch {
    // fallback to empty storage
  }
  return {};
}

function saveStorage(storage) {
  try {
    const dir = path.dirname(STORAGE_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(STORAGE_PATH, JSON.stringify(storage, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to write notification reads storage:', err);
  }
}

function markUserRead(userId, notificationId) {
  if (!userId || !notificationId) return;
  const storage = loadStorage();
  const userKey = String(userId);
  if (!storage[userKey]) {
    storage[userKey] = { readIds: [], readAllBefore: null };
  }
  const notifIdStr = String(notificationId);
  if (!storage[userKey].readIds.includes(notifIdStr)) {
    storage[userKey].readIds.push(notifIdStr);
    if (storage[userKey].readIds.length > 2000) {
      storage[userKey].readIds.shift();
    }
  }
  saveStorage(storage);
}

function markUserAllRead(userId) {
  if (!userId) return;
  const storage = loadStorage();
  const userKey = String(userId);
  if (!storage[userKey]) {
    storage[userKey] = { readIds: [], readAllBefore: null };
  }
  storage[userKey].readAllBefore = new Date().toISOString();
  saveStorage(storage);
}

function isUserRead(userId, notificationId, createdAt) {
  if (!userId || !notificationId) return false;
  const storage = loadStorage();
  const userData = storage[String(userId)];
  if (!userData) return false;

  if (userData.readIds && userData.readIds.includes(String(notificationId))) {
    return true;
  }
  if (userData.readAllBefore && createdAt) {
    const created = new Date(createdAt);
    const before = new Date(userData.readAllBefore);
    if (!isNaN(created) && !isNaN(before) && created <= before) {
      return true;
    }
  }
  return false;
}

module.exports = { markUserRead, markUserAllRead, isUserRead };
