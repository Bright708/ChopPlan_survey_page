import { describe, expect, it } from "vitest";
import { sanitiseSource } from "@/lib/source";

describe("sanitiseSource", () => {
  it("keeps simple sources", () => {
    expect(sanitiseSource("status")).toBe("status");
    expect(sanitiseSource("tiktok")).toBe("tiktok");
    expect(sanitiseSource("pent")).toBe("pent");
    expect(sanitiseSource("pent-hall-2")).toBe("pent-hall-2");
  });

  it("lowercases", () => {
    expect(sanitiseSource("TikTok")).toBe("tiktok");
  });

  it("strips anything that is not a letter, number or dash", () => {
    expect(sanitiseSource("tik tok!")).toBe("tiktok");
    expect(sanitiseSource("<script>alert(1)</script>")).toBe("scriptalert1script");
    expect(sanitiseSource("status_ad.v2")).toBe("statusadv2");
    expect(sanitiseSource("legon🙂")).toBe("legon");
  });

  it("caps length at 40 characters", () => {
    const result = sanitiseSource("a".repeat(100));
    expect(result).toHaveLength(40);
  });

  it("defaults to direct for missing or empty values", () => {
    expect(sanitiseSource(null)).toBe("direct");
    expect(sanitiseSource(undefined)).toBe("direct");
    expect(sanitiseSource("")).toBe("direct");
    expect(sanitiseSource("!!!")).toBe("direct");
    expect(sanitiseSource(42)).toBe("direct");
  });
});
