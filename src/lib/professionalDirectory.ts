export type ProfessionalDirectorySource = "sacssp" | "findhelp" | "therapyroute";

const TRUSTED_HOSTS: Record<ProfessionalDirectorySource, string> = {
  sacssp: "www.sacssp.co.za",
  findhelp: "www.findhelp.co.za",
  therapyroute: "www.therapyroute.com",
};

const DIRECTORY_PATHS = new Set([
  "directory",
  "directories",
  "find",
  "list",
  "practitioners",
  "providers",
  "register",
  "registers",
  "search",
  "south-africa",
  "therapists",
]);

export function isTrustedProfessionalProfileUrl(
  source: ProfessionalDirectorySource,
  candidate: string | null | undefined,
): boolean {
  if (!candidate) return false;

  try {
    const url = new URL(candidate);
    if (
      url.protocol !== "https:" ||
      url.hostname !== TRUSTED_HOSTS[source] ||
      url.username ||
      url.password ||
      url.port
    ) {
      return false;
    }

    const segments = url.pathname.split("/").filter(Boolean).map((part) => part.toLowerCase());
    if (source === "therapyroute") {
      return segments.length === 2 && segments[0] === "therapist";
    }

    return segments.length >= 2 && !DIRECTORY_PATHS.has(segments[0]);
  } catch {
    return false;
  }
}