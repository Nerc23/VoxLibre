import { describe, expect, it } from "vitest";
import { isTrustedProfessionalProfileUrl } from "@/lib/professionalDirectory";

describe("isTrustedProfessionalProfileUrl", () => {
  it("accepts direct profiles on the three approved source sites", () => {
    expect(
      isTrustedProfessionalProfileUrl(
        "therapyroute",
        "https://www.therapyroute.com/therapist/clarina-du-plessis-bloemfontein-za",
      ),
    ).toBe(true);
    expect(
      isTrustedProfessionalProfileUrl(
        "findhelp",
        "https://www.findhelp.co.za/clinical-psychologist/practitioner-name",
      ),
    ).toBe(true);
    expect(
      isTrustedProfessionalProfileUrl(
        "sacssp",
        "https://www.sacssp.co.za/social-worker/practitioner-name",
      ),
    ).toBe(true);
  });

  it("rejects directory homepages and category pages instead of individual profiles", () => {
    expect(
      isTrustedProfessionalProfileUrl(
        "therapyroute",
        "https://www.therapyroute.com/therapists/south-africa",
      ),
    ).toBe(false);
    expect(
      isTrustedProfessionalProfileUrl("findhelp", "https://www.findhelp.co.za"),
    ).toBe(false);
    expect(
      isTrustedProfessionalProfileUrl("sacssp", "https://www.sacssp.co.za/search/social-workers"),
    ).toBe(false);
  });

  it("rejects off-domain and non-HTTPS profile links", () => {
    expect(
      isTrustedProfessionalProfileUrl(
        "therapyroute",
        "https://example.com/therapist/practitioner-name",
      ),
    ).toBe(false);
    expect(
      isTrustedProfessionalProfileUrl(
        "therapyroute",
        "http://www.therapyroute.com/therapist/practitioner-name",
      ),
    ).toBe(false);
  });
});