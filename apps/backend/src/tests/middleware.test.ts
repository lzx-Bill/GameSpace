import { describe, it, expect } from "vitest";
import { z } from "zod";
import { authMiddleware, getCurrentUserId, generateToken } from "../middleware/auth.js";
import { errorHandler } from "../middleware/error.js";

describe("Middleware & Helpers", () => {
  it("should reject request when Authorization header is missing", async () => {
    let statusCode = 0;
    let jsonBody: any = null;
    const mockContext: any = {
      req: { header: () => undefined },
      json: (body: any, code: number) => {
        statusCode = code;
        jsonBody = body;
        return { statusCode, jsonBody };
      }
    };
    const next = async () => {};

    await authMiddleware(mockContext, next);
    expect(statusCode).toBe(401);
    expect(jsonBody.message).toContain("Full authentication is required");
  });

  it("should reject request when Authorization header does not start with Bearer", async () => {
    let statusCode = 0;
    let jsonBody: any = null;
    const mockContext: any = {
      req: { header: () => "Basic 12345" },
      json: (body: any, code: number) => {
        statusCode = code;
        jsonBody = body;
        return { statusCode, jsonBody };
      }
    };
    const next = async () => {};

    await authMiddleware(mockContext, next);
    expect(statusCode).toBe(401);
  });

  it("should reject request when token is invalid or expired", async () => {
    let statusCode = 0;
    let jsonBody: any = null;
    const mockContext: any = {
      req: { header: () => "Bearer invalid.token.payload" },
      json: (body: any, code: number) => {
        statusCode = code;
        jsonBody = body;
        return { statusCode, jsonBody };
      }
    };
    const next = async () => {};

    await authMiddleware(mockContext, next);
    expect(statusCode).toBe(401);
    expect(jsonBody.message).toBe("Invalid or expired token");
  });

  it("should pass through when token is valid and set context userId", async () => {
    const token = generateToken("user-123", "alice");
    let nextCalled = false;
    const store = new Map<string, any>();
    const mockContext: any = {
      req: { header: () => `Bearer ${token}` },
      set: (key: string, val: any) => store.set(key, val),
      get: (key: string) => store.get(key)
    };
    const next = async () => {
      nextCalled = true;
    };

    await authMiddleware(mockContext, next);
    expect(nextCalled).toBe(true);
    expect(store.get("userId")).toBe("user-123");
    expect(getCurrentUserId(mockContext)).toBe("user-123");
  });

  it("should throw error when getCurrentUserId is called without userId in context", () => {
    const mockContext: any = {
      get: () => undefined
    };
    expect(() => getCurrentUserId(mockContext)).toThrow("Unauthorized");
  });

  describe("Error Handler", () => {
    function createMockContext() {
      let statusCode = 0;
      let jsonBody: any = null;
      return {
        context: {
          json: (body: any, code: number) => {
            statusCode = code;
            jsonBody = body;
            return { statusCode, jsonBody };
          }
        } as any,
        getResult: () => ({ statusCode, jsonBody })
      };
    }

    it("should handle ZodError with 400", () => {
      const { context, getResult } = createMockContext();
      let zodErr: any;
      try {
        z.string({ invalid_type_error: "Name must be string" }).parse(123);
      } catch (e) {
        zodErr = e;
      }
      errorHandler(zodErr, context);
      expect(getResult().statusCode).toBe(400);
      expect(getResult().jsonBody.message).toBe("Name must be string");
    });

    it("should handle not found errors with 404", () => {
      const { context, getResult } = createMockContext();
      errorHandler(new Error("Project not found"), context);
      expect(getResult().statusCode).toBe(404);
    });

    it("should handle Unauthorized error with 401", () => {
      const { context, getResult } = createMockContext();
      errorHandler(new Error("Unauthorized"), context);
      expect(getResult().statusCode).toBe(401);
    });

    it("should handle business validation errors with 400", () => {
      const messages = [
        "Username already exists",
        "Invalid credentials",
        "Tag length exceeds 20",
        "Too many tags",
        "Field is required"
      ];
      for (const msg of messages) {
        const { context, getResult } = createMockContext();
        errorHandler(new Error(msg), context);
        expect(getResult().statusCode).toBe(400);
        expect(getResult().jsonBody.message).toBe(msg);
      }
    });

    it("should handle generic unknown errors with 500", () => {
      const { context, getResult } = createMockContext();
      errorHandler(new Error("Database crash"), context);
      expect(getResult().statusCode).toBe(500);
      expect(getResult().jsonBody.message).toBe("Database crash");

      const { context: ctxEmpty, getResult: getEmpty } = createMockContext();
      errorHandler(new Error(""), ctxEmpty);
      expect(getEmpty().statusCode).toBe(500);
      expect(getEmpty().jsonBody.message).toBe("Internal Server Error");
    });
  });
});
