import Router from "express";

import { authenticateUser, authorize } from "../middlewares/auth.middleware.js";

import {
  getAllUsers,
  updateUserRole,
  assignManager,
  setBaseSalary,
  getManagers,
  setLeaveQuota
} from "../controllers/user.controller.js";

const userRouter = Router();


userRouter.use(authenticateUser, authorize("admin"));
userRouter.get("/managers", getManagers);
userRouter.get("/", getAllUsers);
userRouter.patch("/:id/leave-quota", setLeaveQuota);

userRouter.patch("/:id/role", updateUserRole);

userRouter.patch("/:id/manager", assignManager);
userRouter.patch("/:id/salary", setBaseSalary);


export default userRouter;
