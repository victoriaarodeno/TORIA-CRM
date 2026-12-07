import { test } from "node:test";
import { strict as assert } from "node:assert";

import {
  normalizeEmail,
  normalizePhone,
  normalizeName,
  normalizeDate,
} from "./normalisation";

// EMAIL TESTS

test("Email: uppercase and spaces", () => {
  assert.equal(
    normalizeEmail(" MARIA@EXAMPLE.COM "),
    "maria@example.com"
  );
});

test("Email: preserve dots and tags", () => {
  assert.equal(
    normalizeEmail("maria.lopez+shop@gmail.com"),
    "maria.lopez+shop@gmail.com"
  );
});

test("Email: invalid or empty", () => {
  assert.equal(normalizeEmail(""), null);
  assert.equal(normalizeEmail("invalid"), null);
});

// PHONE TESTS

test("Phone: Spanish mobile", () => {
  assert.equal(
    normalizePhone("612 345 678"),
    "+34612345678"
  );
});

test("Phone: UK international format", () => {
  assert.equal(
    normalizePhone("0044 (7700) 900001"),
    "+447700900001"
  );
});

test("Phone: invalid number", () => {
  assert.equal(normalizePhone("123"), null);
});

// NAME TESTS

test("Name: remove accents and uppercase", () => {
  assert.equal(
    normalizeName("MARÍA LÓPEZ"),
    "maria lopez"
  );
});

test("Name: remove extra spaces", () => {
  assert.equal(
    normalizeName("  Ana   García  "),
    "ana garcia"
  );
});

test("Name: phone instead of name", () => {
  assert.equal(
    normalizeName("+447700900001"),
    null
  );
});

// DATE TESTS

test("Date: European format", () => {
  assert.equal(
    normalizeDate("15/11/2026")?.toISOString(),
    "2026-11-15T00:00:00.000Z"
  );
});

test("Date: ISO format", () => {
  assert.equal(
    normalizeDate("2026-11-15")?.toISOString(),
    "2026-11-15T00:00:00.000Z"
  );
});

test("Date: invalid date", () => {
  assert.equal(normalizeDate("31/02/2026"), null);
});
