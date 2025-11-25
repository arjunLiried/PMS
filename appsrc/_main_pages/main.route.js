import express from  "express"
import * as controllerFunctions from "../_main_pages/main.controller.js";

const router = express.Router();

import multer from "multer";
const upload = multer({ storage: multer.memoryStorage() });

router.get("/home", controllerFunctions.getHomePage);
router.get("/", controllerFunctions.getHomePage);
router.get("/login", controllerFunctions.getLoginPage);
router.post("/userlogin/login", upload.none(), controllerFunctions.LoginAction);
router.get("/userlogin/logout", controllerFunctions.LogoutAction);
router.get("/createmenu", controllerFunctions.createMenu);

export default router;