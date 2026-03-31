import express from  "express"
import * as userFunctions from "../settings/user.controller.js";
import * as user_permission_groupFunctions from "../settings/user_permission_group.controller.js";
import * as user_profileFunctions from "../settings/user_profile.controller.js";

import multer from "multer";
const upload = multer({ storage: multer.memoryStorage() });

const router = express.Router();

router.get("/user/search/form", userFunctions.SearchForm);
router.get("/user/search/result", userFunctions.SearchResult);
router.get("/user/create/form", userFunctions.CreateForm);
router.get("/user/edit/form/:id", userFunctions.EditForm);
router.get("/user/delete/form/:id", userFunctions.DeleteForm);
router.post("/user/create/action", upload.none(), userFunctions.CreateAction);
router.post("/user/edit/action/:id", upload.single("file"), userFunctions.EditAction);
router.post("/user/delete/action/:id", upload.none(), userFunctions.DeleteAction);

router.get("/user_permission_group/search/form", user_permission_groupFunctions.SearchForm);
router.get("/user_permission_group/search/result", user_permission_groupFunctions.SearchResult);
router.get("/user_permission_group/create/form", user_permission_groupFunctions.CreateForm);
router.get("/user_permission_group/edit/form/:id", user_permission_groupFunctions.EditForm);
router.get("/user_permission_group/delete/form/:id", user_permission_groupFunctions.DeleteForm);
router.post("/user_permission_group/create/action", upload.none(), user_permission_groupFunctions.CreateAction);
router.post("/user_permission_group/edit/action/:id", upload.none(), user_permission_groupFunctions.EditAction);
router.post("/user_permission_group/delete/action/:id", upload.none(), user_permission_groupFunctions.DeleteAction);

router.get("/user_profile/profile/view", user_profileFunctions.ProfileView);
router.get("/user_profile/change_password/form", user_profileFunctions.ChangePasswordForm);
router.get("/user_profile/reset_password/form", user_profileFunctions.ResetPasswordForm);
router.post("/user_profile/change_password/action", upload.none(), user_profileFunctions.ChangePasswordAction);
router.post("/user_profile/reset_password/action", upload.none(), user_profileFunctions.ResetPasswordAction);

export default router;