import { describe, expect, test } from "vitest"
import { runTest } from "~/utils/test-helpers"

describe("negated deep own property assertions", () => {
  test("passes when the own property does not deeply equal the value", () => {
    return expect(
      runTest(
        `
        pm.test("not deep own property", () => {
          pm.expect({x: {a: 1}}).to.not.have.deep.own.property('x', {a: 2})
        })
      `,
        { global: [], selected: [] },
      )(),
    ).resolves.toEqualRight([
      expect.objectContaining({
        children: [
          expect.objectContaining({
            descriptor: "not deep own property",
            expectResults: [
              expect.objectContaining({
                status: "pass",
              }),
            ],
          }),
        ],
      }),
    ])
  })

  test("fails when the own property deeply equals the value", () => {
    return expect(
      runTest(
        `
        pm.test("not deep own property", () => {
          pm.expect({x: {a: 1}}).to.not.have.deep.own.property('x', {a: 1})
        })
      `,
        { global: [], selected: [] },
      )(),
    ).resolves.toEqualRight([
      expect.objectContaining({
        children: [
          expect.objectContaining({
            descriptor: "not deep own property",
            expectResults: [
              expect.objectContaining({
                status: "fail",
              }),
            ],
          }),
        ],
      }),
    ])
  })
})
