import { expect, it } from "vitest";
import { adConfig, adsenseSetup, sellerRecord } from "./advertising";

const google = {
  ADS_ENABLED: "true", ADS_PROVIDER: "adsense", ADSENSE_VERIFY: "true",
  ADSENSE_CLIENT_ID: "ca-pub-1234567890123456", ADSENSE_APPROVED: "true",
  ADS_PLACEMENTS: "home,categories", ADSENSE_HOME_SLOT: "1234567890", ADSENSE_CATEGORIES_SLOT: "0987654321",
  NODE_ENV: "production", NEXT_PUBLIC_SITE_URL: "https://freerank.dev", DATA_MODE: "db",
};

it("allows seller verification independently of ad serving", () => {
  const verify = { ...google, ADS_ENABLED: "false", ADSENSE_APPROVED: "false" };
  expect(sellerRecord(verify)).toBe("google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n");
  expect(adsenseSetup(verify).enabled).toBe(false);
  expect(sellerRecord({ ...verify, ADSENSE_CLIENT_ID: google.ADSENSE_CLIENT_ID + "\nother" })).toBeNull();
  expect(sellerRecord({ ...verify, ADS_PROVIDER: "direct" })).toBeNull();
  expect(sellerRecord({ ...verify, ADSENSE_VERIFY: "false" })).toBeNull();
});

it("requires a valid production setup for every selected placement", () => {
  expect(adsenseSetup(google).enabled).toBe(true);
  expect(adConfig(google)).toBeNull();
  for (const override of [
    { ADS_ENABLED: "false" }, { ADSENSE_VERIFY: "false" }, { ADSENSE_APPROVED: "false" },
    { ADS_PROVIDER: "carbon" }, { ADSENSE_CLIENT_ID: "invalid" }, { ADSENSE_HOME_SLOT: "invalid" },
    { ADS_PLACEMENTS: "admin" }, { ADS_PLACEMENTS: "home,home" }, { ADSENSE_CATEGORIES_SLOT: "" },
    { VERCEL_ENV: "preview" }, { DATA_MODE: "mock" }, { DB_FIXTURES: "true" },
    { NODE_ENV: "development" }, { NEXT_PUBLIC_SITE_URL: "http://localhost:3000" },
  ]) expect(adsenseSetup({ ...google, ...override }).enabled).toBe(false);
  expect(adsenseSetup({ ...google, ADS_PLACEMENTS: "home", ADSENSE_CATEGORIES_SLOT: "" }).enabled).toBe(true);
});
