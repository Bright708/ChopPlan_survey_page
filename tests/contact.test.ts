import { describe, expect, it } from "vitest";
import { isValidContact } from "@/lib/contact";

describe("isValidContact", () => {
  it("accepts Ghana phone numbers in common formats", () => {
    expect(isValidContact("0241234567")).toBe(true);
    expect(isValidContact("024 123 4567")).toBe(true);
    expect(isValidContact("+233 24 123 4567")).toBe(true);
    expect(isValidContact("+233241234567")).toBe(true);
  });

  it("accepts emails", () => {
    expect(isValidContact("ama@st.ug.edu.gh")).toBe(true);
    expect(isValidContact("  kofi@gmail.com ")).toBe(true);
  });

  it("rejects junk", () => {
    expect(isValidContact("")).toBe(false);
    expect(isValidContact("hello")).toBe(false);
    expect(isValidContact("12345")).toBe(false);
    expect(isValidContact("ama@")).toBe(false);
    expect(isValidContact("024-abc-4567")).toBe(false);
    expect(isValidContact("a".repeat(115) + "@x.com")).toBe(false);
  });
});
