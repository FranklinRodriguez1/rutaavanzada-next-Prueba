import { createUserController, listUsersController } from "../controllers/userController";

export const userRoutes = {
  create: createUserController,
  list: listUsersController,
};
