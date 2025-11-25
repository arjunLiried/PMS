import express from  "express"
import * as userFunctions from "../settings/user.controller.js";
import * as permissionFunctions from "../settings/permission.controller.js";
import * as activityFunctions from "../settings/activity.controller.js";
import * as holidaysFunctions from "../settings/holidays.controller.js";
import * as weekoffFunctions from "../settings/weekoff.controller.js";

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

router.get("/permission/search/form", permissionFunctions.SearchForm);
router.get("/permission/search/result", permissionFunctions.SearchResult);
router.get("/permission/create/form", permissionFunctions.CreateForm);
router.get("/permission/edit/form/:id", permissionFunctions.EditForm);
router.get("/permission/delete/form/:id", permissionFunctions.DeleteForm);
router.post("/permission/create/action", upload.none(), permissionFunctions.CreateAction);
router.post("/permission/edit/action/:id", upload.none(), permissionFunctions.EditAction);
router.post("/permission/delete/action/:id", upload.none(), permissionFunctions.DeleteAction);

router.get("/activity/search/form", activityFunctions.SearchForm);
router.get("/activity/search/result", activityFunctions.SearchResult);
router.get("/activity/create/form", activityFunctions.CreateForm);
router.get("/activity/edit/form/:id", activityFunctions.EditForm);
router.get("/activity/delete/form/:id", activityFunctions.DeleteForm);
router.post("/activity/create/action", upload.none(), activityFunctions.CreateAction);
router.post("/activity/edit/action/:id", upload.none(), activityFunctions.EditAction);
router.post("/activity/delete/action/:id", upload.none(), activityFunctions.DeleteAction);

router.get("/holidays/search/form", holidaysFunctions.SearchForm);
router.get("/holidays/search/result", holidaysFunctions.SearchResult);
router.get("/holidays/create/form", holidaysFunctions.CreateForm);
router.get("/holidays/edit/form/:id", holidaysFunctions.EditForm);
router.get("/holidays/delete/form/:id", holidaysFunctions.DeleteForm);
router.post("/holidays/create/action", upload.none(), holidaysFunctions.CreateAction);
router.post("/holidays/edit/action/:id", upload.none(), holidaysFunctions.EditAction);
router.post("/holidays/delete/action/:id", upload.none(), holidaysFunctions.DeleteAction);

router.get("/weekoff/search/form", weekoffFunctions.SearchForm);
router.get("/weekoff/search/result", weekoffFunctions.SearchResult);
router.get("/weekoff/create/form", weekoffFunctions.CreateForm);
router.get("/weekoff/edit/form/:id", weekoffFunctions.EditForm);
router.get("/weekoff/delete/form/:id", weekoffFunctions.DeleteForm);
router.post("/weekoff/create/action", upload.none(), weekoffFunctions.CreateAction);
router.post("/weekoff/edit/action/:id", upload.none(), weekoffFunctions.EditAction);
router.post("/weekoff/delete/action/:id", upload.none(), weekoffFunctions.DeleteAction);

export default router;