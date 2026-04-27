import { UserRole } from "@prisma/client";
import { createUser, getUsers } from "../services/userService";

export type CreateUserBody = {
  email: string;
  password: string;
  role?: UserRole;
};

export async function createUserController(body: CreateUserBody) {
  return createUser(body);
}

export async function listUsersController() {
  return getUsers();
}
