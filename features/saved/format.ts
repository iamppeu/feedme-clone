// Saved dates read as a Korean calendar day, regardless of where the server runs.
export function formatSavedDate(iso: string): string {
  return new Date(iso).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Seoul",
  });
}
