import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { models } from "../site/models.mjs";

test("landed cost includes duty and divides by usable units", () => {
  const result = models.landed({ qty: 500, rejects: 10, price: 4.8, freight: 180, base: 2400, rate: 5, fees: 75 });
  assert.equal(result["Estimated duty"], 120);
  assert.equal(result["Order or batch cost"], 2775);
  assert.equal(result["Cost per usable unit"], 2775 / 490);
});

test("quote comparison tops up expected rejects and honors the MOQ", () => {
  const result = models.compare({ demand: 400, aminimum: 500, arejects: 10, aprice: 4.8, afees: 375,
    bminimum: 400, brejects: 4, bprice: 5, bfees: 100 });
  assert.equal(result["Supplier A order quantity"], 500);
  assert.equal(result["Supplier A surplus usable units"], 90);
  assert.equal(result["Supplier B order quantity"], 404);
  assert.equal(result["Supplier B order cash"], 2120);
});

test("margin handles loss and rejects zero selling price", () => {
  const result = models.margin({ sell: 10, cost: 12, volume: 50, target: 25 });
  assert.equal(result["Gross margin (%)"], -20);
  assert.equal(result["Price at target margin"], 16);
  assert.throws(() => models.margin({ sell: 0 }), /greater than zero/);
});

test("MOQ rounds up to an order multiple", () => {
  assert.deepEqual(models.moq({ demand: 75, minimum: 100, pack: 24, price: 2, fees: 10 }),
    { "Order quantity": 120, "Order cash": 250, "Surplus units": 45, "Surplus product spend": 90 });
});

test("CNC finishes usable units only and rejects unusable batches", () => {
  const input = { qty: 10, rejects: 2, setup: 20, minutes: 30, hour: 50, material: 2, finish: 3 };
  assert.equal(models.cnc(input)["Order or batch cost"], 314);
  assert.throws(() => models.cnc({ ...input, rejects: 10 }), /lower than/);
});

test("PCB applies board costs at ordered quantity and supports bare boards", () => {
  const result = models.pcb({ qty: 100, rejects: 5, setup: 25, shipping: 10, board: 2, parts: 0, assembly: 0 });
  assert.equal(result["Order or batch cost"], 235);
  assert.equal(result["Cost per usable unit"], 235 / 95);
});

test("static pages have unique titles, valid local links and accessible calculator markup", () => {
  const site = new URL("../site/", import.meta.url);
  const titles = new Set();
  for (const file of readdirSync(site).filter(name => name.endsWith(".html"))) {
    const html = readFileSync(new URL(file, site), "utf8");
    const title = html.match(/<title>([^<]+)<\/title>/)[1];
    assert(!titles.has(title));
    titles.add(title);
    assert.match(html, /<html lang="en">/);
    assert.match(html, /name="description" content="[^"]+"/);
    assert.match(html, /<main[^>]+id="main"/);
    for (const [, href] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const target = new URL(href, new URL(file, site));
      assert.equal(target.protocol, "file:");
      assert(existsSync(target), href);
      if (target.hash) assert(readFileSync(target, "utf8").includes('id="' + target.hash.slice(1) + '"'));
    }
    for (const [, id] of html.matchAll(/<input id="([^"]+)"/g)) {
      assert(html.includes('<label for="' + id + '"'));
    }
    if (html.includes("<form")) {
      assert.match(html, /aria-live="polite"/);
      assert.doesNotMatch(html, /<input[^>]+ name=/);
    }
  }
  assert.equal(titles.size, 9);
});
