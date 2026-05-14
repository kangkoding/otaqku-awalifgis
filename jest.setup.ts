// Global test setup. Add polyfills or global mocks here if needed.
// Use bracket notation to bypass NODE_ENV's readonly type in Node typings.
(process.env as Record<string, string>).NODE_ENV = "test";
