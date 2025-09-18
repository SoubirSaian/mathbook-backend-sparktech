import express from "express";
import { updateProfileController } from "./profile.controller";
import changePasswordConfirmationTemp from "../../../mail/changePasswordTemp";
import { authorizeUser } from "../../middleware/AuthMiddleware";
import { uploadProfile } from "../../../utils/multerUpload";

const profileRouter = express.Router();


profileRouter.patch("/update-profile", authorizeUser, uploadProfile.single("profile-image") , updateProfileController);
profileRouter.patch("/change-profile-password", authorizeUser, changePasswordConfirmationTemp);

export default profileRouter;