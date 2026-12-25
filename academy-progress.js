export function normalizeAcademyProgress(values, tracks) {
  if (!Array.isArray(values) || !Array.isArray(tracks)) return [];
  const validLessonCodes = new Set(
    tracks.flatMap(track => Array.isArray(track.lessons) ? track.lessons.map(lesson => lesson.id) : [])
  );
  const trackById = new Map(tracks.map(track => [track.id, track]));
  const normalized = values.map(value => {
    if (typeof value !== "string") return null;
    if (validLessonCodes.has(value)) return value;
    const parts = value.split(":");
    if (
      parts.length !== 2 ||
      !trackById.has(parts[0]) ||
      parts[1].trim() === "" ||
      !Number.isInteger(Number(parts[1])) ||
      Number(parts[1]) < 0
    ) return null;
    return trackById.get(parts[0])?.lessons?.[Number(parts[1])]?.id || null;
  }).filter(Boolean);
  return Array.from(new Set(normalized));
}
