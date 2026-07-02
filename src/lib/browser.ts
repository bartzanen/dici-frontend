/**
 * Safari can't talk to the local model when the app is served over HTTPS:
 * unlike Chrome/Edge/Firefox, it doesn't treat http://localhost as a
 * trustworthy origin, so requests to the model server are blocked.
 */
export function isSafari(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  return /safari/i.test(ua) && !/chrome|chromium|crios|edg|opr|fxios/i.test(ua);
}
