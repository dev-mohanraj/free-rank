import { expect, it } from "vitest";
import { adsTxt, developerAds, verificationClient, adConfig, adsenseSetup, sellerRecord } from "./advertising";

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
  expect(adsenseSetup({ ...google, NEXT_PUBLIC_SITE_URL: "https://www.freerank.dev" }).enabled).toBe(true);
  expect(adConfig(google)).toBeNull();
  for (const override of [
    { ADS_ENABLED: "false" }, { ADSENSE_VERIFY: "false" }, { ADSENSE_APPROVED: "false" },
    { ADS_PROVIDER: "carbon" }, { ADSENSE_CLIENT_ID: "invalid" }, { ADSENSE_HOME_SLOT: "invalid" },
    { ADS_PLACEMENTS: "admin" }, { ADS_PLACEMENTS: "home,home" }, { ADSENSE_CATEGORIES_SLOT: "" },
    { NEXT_PUBLIC_SITE_URL: "https://www.freerank.dev.example.org" }, { NEXT_PUBLIC_SITE_URL: "http://www.freerank.dev" },
    { VERCEL_ENV: "preview" }, { DATA_MODE: "mock" }, { DB_FIXTURES: "true" },
    { NODE_ENV: "development" }, { NEXT_PUBLIC_SITE_URL: "http://localhost:3000" },
  ]) expect(adsenseSetup({ ...google, ...override }).enabled).toBe(false);
  expect(adsenseSetup({ ...google, ADS_PLACEMENTS: "home", ADSENSE_CATEGORIES_SLOT: "" }).enabled).toBe(true);
});

const carbon = { ...google, ADS_PROVIDER: "carbon", CARBON_APPROVED: "true",
  CARBON_SCRIPT_URL: "https://cdn.carbonads.com/carbon.js?serve=example&placement=example&format=cover" };
const ethical = { ...google, ADS_PROVIDER: "ethical", ETHICALADS_PUBLISHER: "sample-site", ETHICALADS_APPROVED: "true" };

it("selects a single approved network only on the production catalog", () => {
  expect(developerAds(carbon).active).toEqual({ network: "carbon", src: carbon.CARBON_SCRIPT_URL });
  expect(developerAds(ethical).active).toEqual({ network: "ethical", publisher: "sample-site" });
  expect(developerAds(google).active).toBeNull();
  for (const env of [carbon, ethical]) {
    expect(adConfig(env)).toBeNull();
    expect(adsenseSetup(env).enabled).toBe(false);
    expect(verificationClient(env)).toBeNull();
    for (const override of [{ ADS_ENABLED: "false" }, { ADS_PLACEMENTS: "admin" }, { DATA_MODE: "mock" },
      { VERCEL_ENV: "preview" }, { NEXT_PUBLIC_SITE_URL: "https://other.example" }]) {
      expect(developerAds({ ...env, ...override }).active).toBeNull();
    }
  }
  expect(developerAds({ ...carbon, CARBON_APPROVED: "false" }).active).toBeNull();
  expect(developerAds({ ...ethical, ETHICALADS_APPROVED: "false" }).active).toBeNull();
  expect(developerAds({ ...ethical, ETHICALADS_PUBLISHER: "<script>" }).active).toBeNull();
  for (const src of ["http://cdn.carbonads.com/carbon.js", carbon.CARBON_SCRIPT_URL.replace(".com/", ".com.example/"),
    carbon.CARBON_SCRIPT_URL + "&serve=again", carbon.CARBON_SCRIPT_URL.replace("cover", "classic")]) {
    expect(developerAds({ ...carbon, CARBON_SCRIPT_URL: src }).active).toBeNull();
  }
});

it("merges provider-issued records without overwriting the Google seller", () => {
  const row = "media.net, example, DIRECT, abc123";
  const env = { ...google, ADS_ENABLED: "false", ADS_TXT_EXTRA: row + ";" + row };
  expect(adsTxt(env)).toBe(row + "\n" + sellerRecord(google));
  expect(adsTxt({ ...env, ADS_PROVIDER: "medianet" })).toBe(row + "\n");
  expect(adsTxt({ ...env, DATA_MODE: "mock" })).toBeNull();
  for (const extra of ["<script>", "example.org, a, WRONG", "example.org, a, DIRECT\ninvalid"]) {
    expect(adsTxt({ ...env, ADS_TXT_EXTRA: row + ";" + extra })).toBe(sellerRecord(google));
  }
});
