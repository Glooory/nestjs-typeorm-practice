import { BadRequestException } from "@nestjs/common";
import { isAfter, isBefore, validateStartAndEndAt } from "./date";

describe("Date Utilities", () => {
  describe("isBefore", () => {
    it("should return true if start is before end", () => {
      const start = new Date("2023-01-01T10:00:00Z");
      const end = new Date("2023-01-01T11:00:00Z");
      expect(isBefore(start, end)).toBe(true);
    });

    it("should return false if start is after end", () => {
      const start = new Date("2023-01-01T11:00:00Z");
      const end = new Date("2023-01-01T10:00:00Z");
      expect(isBefore(start, end)).toBe(false);
    });

    it("should return false if dates are equal", () => {
      const date = new Date("2023-01-01T10:00:00Z");
      expect(isBefore(date, date)).toBe(false);
    });

    it("should correctly compare dates even if they have the same milliseconds part", () => {
      // This test is designed to catch the current bug where getMilliseconds() is used
      const start = new Date("2023-01-01T10:00:00.500Z");
      const end = new Date("2023-01-02T10:00:00.500Z"); // Next day, same millisecond part
      expect(isBefore(start, end)).toBe(true);
    });
  });

  describe("isAfter", () => {
    it("should return true if start is after end", () => {
      const start = new Date("2023-01-01T11:00:00Z");
      const end = new Date("2023-01-01T10:00:00Z");
      expect(isAfter(start, end)).toBe(true);
    });

    it("should return false if start is before end", () => {
      const start = new Date("2023-01-01T10:00:00Z");
      const end = new Date("2023-01-01T11:00:00Z");
      expect(isAfter(start, end)).toBe(false);
    });
  });

  describe("validateStartAndEndAt", () => {
    it("should return true if start is null", () => {
      const end = new Date();
      expect(validateStartAndEndAt(null, end)).toBe(true);
    });

    it("should return true if end is null", () => {
      const start = new Date();
      expect(validateStartAndEndAt(start, null)).toBe(true);
    });

    it("should return true if both are null", () => {
      expect(validateStartAndEndAt(null, null)).toBe(true);
    });

    it("should return true if start is before end", () => {
      const start = new Date("2023-01-01");
      const end = new Date("2023-01-02");
      expect(validateStartAndEndAt(start, end)).toBe(true);
    });

    it("should throw BadRequestException if start is after end", () => {
      const start = new Date("2023-01-02");
      const end = new Date("2023-01-01");
      expect(() => validateStartAndEndAt(start, end)).toThrow(
        BadRequestException,
      );
    });

    it("should throw BadRequestException if start and end are equal", () => {
      // isBefore(date, date) returns false, so !isBefore returns true, leading to throw
      const date = new Date("2023-01-01");
      expect(() => validateStartAndEndAt(date, date)).toThrow(
        BadRequestException,
      );
    });
  });
});
