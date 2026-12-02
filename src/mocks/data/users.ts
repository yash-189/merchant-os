import { DEMO_ACCOUNTS } from "../constants";

export interface MockUser {
  id: string;
  name: string;
  role: string;
  email: string;
  password: string;
}

export const users: MockUser[] = DEMO_ACCOUNTS.map((account) => ({
  id: account.id,
  name: account.name,
  role: account.role,
  email: account.email,
  password: account.password,
}));
