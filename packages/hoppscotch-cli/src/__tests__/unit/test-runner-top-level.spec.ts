import { describe, expect, test } from "vitest";
import { makeRESTRequest } from "@hoppscotch/data";
import * as E from "fp-ts/Either";

import {
  getTestMetrics,
  hasAllTestsPassed,
  testRunner,
} from "../../utils/test";
import { HoppEnvs } from "../../types/request";

const SAMPLE_ENVS: HoppEnvs = {
  global: [],
  selected: [],
};

const SAMPLE_RESPONSE = {
  status: 200,
  headers: [],
  body: {},
  statusText: "OK",
  responseTime: 100,
};

const SAMPLE_REQUEST = makeRESTRequest({
  name: "request",
  method: "GET",
  endpoint: "https://example.com",
  params: [],
  headers: [],
  preRequestScript: "",
  testScript: "",
  auth: { authActive: false, authType: "none" },
  body: {
    contentType: null,
    body: null,
  },
  requestVariables: [],
  description: null,
  responses: {},
});

describe("testRunner - assertions outside pw.test", () => {
  test("a failing top-level assertion fails the request", async () => {
    const result = await testRunner({
      request: makeRESTRequest({
        ...SAMPLE_REQUEST,
        testScript: `pw.expect(pw.response.status).toBe(500);`,
      }),
      envs: SAMPLE_ENVS,
      response: SAMPLE_RESPONSE,
      legacySandbox: false,
    })();

    expect(result).toBeRight();

    if (E.isRight(result)) {
      const { testsReport } = result.right;

      expect(testsReport).toEqual([
        expect.objectContaining({
          descriptor: "Top-level assertions",
          failed: 1,
          passed: 0,
        }),
      ]);
      expect(hasAllTestsPassed(testsReport)).toBe(false);
      expect(getTestMetrics(testsReport, 0, []).tests.failed).toBe(1);
    }
  });

  test("a passing top-level assertion is reported", async () => {
    const result = await testRunner({
      request: makeRESTRequest({
        ...SAMPLE_REQUEST,
        testScript: `pw.expect(pw.response.status).toBe(200);`,
      }),
      envs: SAMPLE_ENVS,
      response: SAMPLE_RESPONSE,
      legacySandbox: false,
    })();

    expect(result).toBeRight();

    if (E.isRight(result)) {
      const { testsReport } = result.right;

      expect(testsReport).toEqual([
        expect.objectContaining({
          descriptor: "Top-level assertions",
          failed: 0,
          passed: 1,
        }),
      ]);
      expect(hasAllTestsPassed(testsReport)).toBe(true);
      expect(getTestMetrics(testsReport, 0, []).tests.passed).toBe(1);
    }
  });

  test("a script without top-level assertions has no synthetic report", async () => {
    const result = await testRunner({
      request: makeRESTRequest({
        ...SAMPLE_REQUEST,
        testScript: `pw.test("status is 200", () => {
          pw.expect(pw.response.status).toBe(200);
        });`,
      }),
      envs: SAMPLE_ENVS,
      response: SAMPLE_RESPONSE,
      legacySandbox: false,
    })();

    expect(result).toBeRight();

    if (E.isRight(result)) {
      const { testsReport } = result.right;

      expect(testsReport).toEqual([
        expect.objectContaining({
          descriptor: "status is 200",
          failed: 0,
          passed: 1,
        }),
      ]);
    }
  });
});
