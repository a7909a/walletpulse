import assert from "node:assert/strict";
import { test } from "node:test";
import { shortMint, tokenLabel, tokenSymbol } from "../src/tokens.js";

test("known mints resolve to their symbol", () => {
  assert.equal(tokenSymbol("EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v"), "USDC");
  assert.equal(tokenSymbol("DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263"), "BONK");
  assert.equal(tokenSymbol("So11111111111111111111111111111111111111112"), "wSOL");
});

test("unknown mints are never guessed", () => {
  assert.equal(tokenSymbol("DxDxKQ6gfcTxQfQ8JGJ5NaJPeEokqVxohETaqZwBmtGS"), null);
});

test("labels pair symbol with shortened mint; unknown shows mint only", () => {
  assert.equal(
    tokenLabel("EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v"),
    "USDC (EPjF…Dt1v)",
  );
  assert.equal(
    tokenLabel("DxDxKQ6gfcTxQfQ8JGJ5NaJPeEokqVxohETaqZwBmtGS"),
    "DxDx…mtGS",
  );
});

test("shortMint leaves short strings untouched", () => {
  assert.equal(shortMint("abc"), "abc");
});
