import { expect, it } from "vitest";
import { listParts, messageParts, slot } from "./message-parts";

const [a, b, c] = [{ name: "A" }, { name: "B" }, { name: "C" }];

it("lists items with the page language's words between them", () => {
  expect(listParts([a], "de")).toEqual([a]);
  expect(listParts([a, b, c], "de")).toEqual([a, ", ", b, " und ", c]);
});

it("puts the parts where the message has its slot", () => {
  expect(messageParts(`Übersetzt von ${slot}`, [a])).toEqual([
    "Übersetzt von ",
    a,
  ]);
  expect(messageParts(`${slot} çêkir`, [a])).toEqual([a, " çêkir"]);
});
