#!/usr/bin/env node
"use strict";

const path = require("path");
const fs = require("fs");

const SERVICE_NAME = "vaultpay-gateway";

const routeConfigStr = `{
  basePath: "/api/v1",
  service: "${SERVICE_NAME}",
  routes: [
    { path: "/api/users", method: "GET", handler: "listUsers", middleware: ["auth", "rateLimit"] },
    { path: "/api/users/:id", method: "GET", handler: "getUser", middleware: ["auth"] },
    { path: "/api/payments", method: "POST", handler: "createPayment", middleware: ["auth", "validate", "rateLimit"] },
    { path: "/api/payments/:id", method: "GET", handler: "getPayment", middleware: ["auth"] },
    { path: "/api/payments/:id/refund", method: "POST", handler: "refundPayment", middleware: ["auth", "admin"] },
    { path: "/api/transactions", method: "GET", handler: "listTransactions", middleware: ["auth", "rateLimit"] },
    { path: "/api/transactions/:id", method: "GET", handler: "getTransaction", middleware: ["auth"] },
    { path: "/api/transfers", method: "POST", handler: "initiateTransfer", middleware: ["auth", "validate", "rateLimit"] },
    { path: "/api/transfers/:id/status", method: "GET", handler: "getTransferStatus", middleware: ["auth"] },
    { path: "/api/balance", method: "GET", handler: "getBalance", middleware: ["auth"] },
    { path: "/api/balance/history", method: "GET", handler: "getBalanceHistory", middleware: ["auth", "rateLimit"] },
    { path: "/api/invoices", method: "POST", handler: "createInvoice", middleware: ["auth", "validate"] },
    { path: "/api/invoices/:id", method: "GET", handler: "getInvoice", middleware: ["auth"] },
    { path: "/api/invoices/:id/pay", method: "POST", handler: "payInvoice", middleware: ["auth", "validate"] },
    { path: "/api/webhooks", method: "POST", handler: "registerWebhook", middleware: ["auth", "admin"] },
    { path: "/api/webhooks/:id", method: "DELETE", handler: "removeWebhook", middleware: ["auth", "admin"] }
  ]
}`;

console.log("VaultPay Route Code Generator");
console.log("============================");
console.log("");
console.log("Parsing route configuration...");

const config = eval("(" + routeConfigStr + ")");

console.log(`Found ${config.routes.length} route definitions for ${config.service}`);
console.log(`Base path: ${config.basePath}`);
console.log("");
console.log("Generating route handlers...");
console.log("");

const handlerTemplates = {
  GET: `
    const params = req.params || {};
    const query = req.query || {};
    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 20;
    const offset = (page - 1) * limit;
    res.json({
      data: [],
      pagination: { page: page, limit: limit, offset: offset },
      timestamp: new Date().toISOString()
    });
  `,
  POST: `
    const body = req.body || {};
    if (!body || Object.keys(body).length === 0) {
      res.status(400).json({ error: "Request body is required" });
      return;
    }
    const id = require("crypto").randomUUID();
    res.status(201).json({
      id: id,
      status: "created",
      timestamp: new Date().toISOString()
    });
  `,
  DELETE: `
    const id = req.params.id;
    if (!id) {
      res.status(400).json({ error: "Resource ID is required" });
      return;
    }
    res.status(204).end();
  `
};

const generatedRoutes = [];

config.routes.forEach(function (route) {
  const templateBody = handlerTemplates[route.method] || handlerTemplates["GET"];

  const handlerFn = new Function("req", "res", templateBody);

  const middlewareChain = route.middleware
    .map(function (mw) {
      return `middleware.${mw}()`;
    })
    .join(", ");

  const registration = {
    method: route.method.toLowerCase(),
    path: route.path,
    handler: route.handler,
    fn: handlerFn,
    middleware: route.middleware
  };

  generatedRoutes.push(registration);

  console.log(
    `  Generated handler for ${route.method} ${route.path} -> ${route.handler}()`
  );
});

console.log("");
console.log("Route registration output:");
console.log("==========================");
console.log("");

generatedRoutes.forEach(function (route) {
  const middlewareStr = route.middleware
    .map(function (mw) {
      return `middleware.${mw}()`;
    })
    .join(", ");

  console.log(
    `router.${route.method}("${route.path}", ${middlewareStr}, handlers.${route.handler});`
  );
});

console.log("");
console.log(`Code generation complete. ${generatedRoutes.length} routes registered.`);
