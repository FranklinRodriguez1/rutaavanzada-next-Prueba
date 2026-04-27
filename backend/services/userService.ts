import { UserRole } from "@prisma/client";
import { hashPassword } from "../utils/hashPassword";
import { prisma } from "../utils/prisma";

export type CreateUserInput = {
  email: string;
  password: string;
  role?: UserRole;
};

export async function createUser(input: CreateUserInput) {
  const email = input.email.trim().toLowerCase();
  const password = input.password.trim();

  if (!email) {
    throw new Error("El email es obligatorio");
  }

  if (!password) {
    throw new Error("La contraseña es obligatoria");
  }

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new Error("Ya existe un usuario con ese email");
  }

  const user = await prisma.user.create({
    data: {
      email,
      password: hashPassword(password),
      role: input.role ?? UserRole.CLIENT,
    },
    select: {
      id: true,
      email: true,
      role: true,
      createdAt: true,
    },
  });

  return user;
}

export async function getUsers() {
  return prisma.user.findMany({
    select: {
      id: true,
      email: true,
      role: true,
      createdAt: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}
