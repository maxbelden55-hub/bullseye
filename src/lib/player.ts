const KEY = "bullseye:v1:player";

/** Anonymous id for this browser, used for official daily scores and leaderboards. */
export function getPlayerId(): string {
  try {
    let id = localStorage.getItem(KEY);
    if (!id || !/^[0-9a-f-]{36}$/.test(id)) {
      id = crypto.randomUUID();
      localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    return "00000000-0000-4000-8000-000000000000";
  }
}
