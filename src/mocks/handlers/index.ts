import { authHandlers } from "./auth";
import { customerHandlers } from "./customers";
import { dashboardHandlers } from "./dashboard";
import { erpHandlers } from "./erp";
import { orderHandlers } from "./orders";
import { productHandlers } from "./products";
import { workspaceHandlers } from "./workspace";

export function createHandlers(baseUrl: string) {
  return [
    ...authHandlers(baseUrl),
    ...dashboardHandlers(baseUrl),
    ...workspaceHandlers(baseUrl),
    ...customerHandlers(baseUrl),
    ...orderHandlers(baseUrl),
    ...productHandlers(baseUrl),
    ...erpHandlers(baseUrl),
  ];
}
