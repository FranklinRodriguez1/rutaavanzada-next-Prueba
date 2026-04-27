import { UserRole } from "@prisma/client";
import { hashPassword, verifyPassword } from "../utils/hashPassword";
import { prisma } from "../utils/prisma";
import { signSessionToken } from "../utils/jwt";
import { getSessionPayload } from "../utils/session";

export type PublicUser = {
  id: string;
  email: string;
  role: UserRole;
  createdAt: Date;
};

type RegisterInput = {
  email: string;
  password: string;
  role?: UserRole;
};

type LoginInput = {
  email: string;
  password: string;
};

const publicUserSelect = {
  id: true,
  email: true,
  role: true,
  createdAt: true,
} as const;

const authUserSelect = {
  id: true,
  email: true,
  password: true,
  role: true,
  createdAt: true,
} as const;

export async function registerUser(input: RegisterInput): Promise<PublicUser> {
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
    select: { id: true },
  });

  if (existingUser) {
    throw new Error("Ya existe un usuario con ese email");
  }

  return prisma.user.create({
    data: {
      email,
      password: hashPassword(password),
      role: input.role ?? UserRole.CLIENT,
    },
    select: publicUserSelect,
  });
}

export async function loginUser(input: LoginInput) {
  const email = input.email.trim().toLowerCase();
  const password = input.password.trim();

  if (!email || !password) {
    throw new Error("Email y contraseña son obligatorios");
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: authUserSelect,
  });

  if (!user) {
    throw new Error("Credenciales invalidas");
  }

  const isPasswordValid = verifyPassword(password, user.password);

  if (!isPasswordValid) {
    throw new Error("Credenciales invalidas");
  }

  const accessToken = signSessionToken(
    {
      type: "access",
      sub: user.id,
      email: user.email,
      role: user.role,
    },
    60 * 5
  );

  const refreshToken = signSessionToken(
    {
      type: "refresh",
      sub: user.id,
      email: user.email,
      role: user.role,
    },
    60 * 15
  );

  return {
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    } satisfies PublicUser,
    accessToken,
    refreshToken,
  };
}

export async function rotateSessionTokens(payload: {
  sub: string;
  email: string;
  role: UserRole;
}) {
  const accessToken = signSessionToken(
    {
      type: "access",
      sub: payload.sub,
      email: payload.email,
      role: payload.role,
    },
    60 * 5
  );

  const refreshToken = signSessionToken(
    {
      type: "refresh",
      sub: payload.sub,
      email: payload.email,
      role: payload.role,
    },
    60 * 15
  );

  return { accessToken, refreshToken };
}

export async function getCurrentUser() {
  const session = await getSessionPayload();

  if (!session) {
    return null;
  }

  return prisma.user.findUnique({
    where: { id: session.sub },
    select: publicUserSelect,
  });
}

export async function listUsers() {
  return prisma.user.findMany({
    select: publicUserSelect,
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getUserById(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: publicUserSelect,
  });
}
