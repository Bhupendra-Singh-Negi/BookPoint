import express from "express"
import { authorizedRole, isAuthenticated } from "../middlewares/isAuthenticated.middleware.js";
import { applyFine, clearFine, getFineSettings, getIssues, getStudentIssues, issueManualBooks, returnBook, updateFineSettings } from "../controllers/book.controller.js";

const router= express.Router();

router.get("/fine-setting",isAuthenticated,getFineSettings)
router.get("/issues/student",isAuthenticated,authorizedRole("user"),getStudentIssues)

router.get("/issues",isAuthenticated,authorizedRole("admin"),getIssues)
router.get("/issues-manual",isAuthenticated,authorizedRole("admin"),issueManualBooks)

router.put("/issues/:id/return", isAuthenticated,authorizedRole("admin"), returnBook)
router.put("/issues/:id/fine", isAuthenticated,authorizedRole("admin"), applyFine)

router.put("/issues/:id/clear-fine", isAuthenticated,authorizedRole("admin"), clearFine)
router.put("/fine-settings", isAuthenticated,authorizedRole("admin"), updateFineSettings)

export default router;