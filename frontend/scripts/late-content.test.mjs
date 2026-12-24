import test from "node:test";
import assert from "node:assert/strict";
import {lateContent} from "./late-content.mjs";

const page = row => `<script>self.__next_f.push([1,${JSON.stringify("3:" + JSON.stringify(row) + "\n")}])</script>`;

test("finds late content directly inside an element or link", () => {
  assert.deepEqual(lateContent(page(["$", "div", null, {className: "box", children: [["$", "p", null, {children: "a"}], "$L5"]}])), ["div.box"]);
  assert.deepEqual(lateContent(page(["$", "$Lf", "1", {href: "/x", className: "card", children: ["$", "div", null, {children: "$L6"}]}])), ["div."]);
  assert.deepEqual(lateContent(page(["$", "$Lf", "1", {href: "/x", className: "card", children: "$L6"}])), ["$Lf.card"]);
});

test("accepts late content held by a component", () => {
  assert.deepEqual(lateContent(page(["$", "$L4", null, {className: "box", children: ["$L5", ["$", "$L7", null, {children: "a"}]]}])), []);
});
