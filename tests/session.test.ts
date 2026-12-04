import { describe, expect, it } from "vitest";
import {
  canRecord,
  isValidSessionId,
  parseCounts,
  withRecorded,
  type EventCounts,
} from "@/lib/session";

function recordRepeatedly(event: "page_view" | "cta_click", times: number) {
  let counts: EventCounts = {};
  let recorded = 0;
  for (let i = 0; i < times; i++) {
    if (canRecord(counts, event)) {
      counts = withRecorded(counts, event);
      recorded++;
    }
  }
  return recorded;
}

describe("session limits", () => {
  it("records only one page_view per session, however many refreshes", () => {
    expect(recordRepeatedly("page_view", 10)).toBe(1);
  });

  it("records at most 3 cta_click per session", () => {
    expect(recordRepeatedly("cta_click", 2)).toBe(2);
    expect(recordRepeatedly("cta_click", 10)).toBe(3);
  });

  it("keeps the two limits independent", () => {
    let counts: EventCounts = withRecorded({}, "page_view");
    expect(canRecord(counts, "page_view")).toBe(false);
    expect(canRecord(counts, "cta_click")).toBe(true);
    counts = withRecorded(withRecorded(withRecorded(counts, "cta_click"), "cta_click"), "cta_click");
    expect(canRecord(counts, "cta_click")).toBe(false);
  });

  it("does not mutate the counts it is given", () => {
    const counts: EventCounts = {};
    withRecorded(counts, "cta_click");
    expect(counts).toEqual({});
  });
});

describe("parseCounts", () => {
  it("reads saved counts", () => {
    expect(parseCounts('{"page_view":1,"cta_click":2}')).toEqual({ page_view: 1, cta_click: 2 });
  });

  it("treats missing or broken data as empty", () => {
    expect(parseCounts(null)).toEqual({});
    expect(parseCounts("")).toEqual({});
    expect(parseCounts("not json")).toEqual({});
    expect(parseCounts("null")).toEqual({});
    expect(parseCounts("[1,2]")).toEqual({});
  });

  it("ignores unknown keys and invalid numbers", () => {
    expect(parseCounts('{"page_view":-1,"cta_click":"3","signup":5}')).toEqual({});
    expect(parseCounts('{"cta_click":1.5}')).toEqual({});
  });
});

describe("isValidSessionId", () => {
  it("accepts a random UUID", () => {
    expect(isValidSessionId("3f2b8c1e-9a4d-4e6f-8b2a-1c3d5e7f9a0b")).toBe(true);
  });

  it("rejects bad ids", () => {
    expect(isValidSessionId("")).toBe(false);
    expect(isValidSessionId("short")).toBe(false);
    expect(isValidSessionId("x".repeat(41))).toBe(false);
    expect(isValidSessionId("has spaces in it")).toBe(false);
    expect(isValidSessionId(undefined)).toBe(false);
  });
});
