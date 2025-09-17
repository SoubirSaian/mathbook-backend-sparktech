import express from "express";
import { updateProfileController } from "./profile.controller";
import changePasswordConfirmationTemp from "../../../mail/changePasswordTemp";
import { authorizeUser } from "../../middleware/AuthMiddleware";

const profileRouter = express.Router();


profileRouter.patch("/update-profile", authorizeUser, updateProfileController);
profileRouter.patch("/change-profile-password", authorizeUser, changePasswordConfirmationTemp);

export default profileRouter;