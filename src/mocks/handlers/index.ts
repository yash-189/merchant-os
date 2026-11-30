import { authHandlers } from "./auth";
import { customerHandlers } from "./customers";
import { dashboardHandlers } from "./dashboard";
import { orderHandlers } from "./orders";
import { productHandlers } from "./products";

export function createHandlers(baseUrl: string) {
  return [
    ...authHandlers(baseUrl),
    ...dashboardHandlers(baseUrl),
    ...customerHandlers(baseUrl),
    ...orderHandlers(baseUrl),
    ...productHandlers(baseUrl),
  ];
}
