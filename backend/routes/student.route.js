import express from "express"
import { authorizedRole, isAuthenticated } from "../middlewares/isAuthenticated.middleware.js"
import { searchStudentByRollNo } from "../controllers/student.controller.js"

const router=express.Router()

router.get("/search-by-roll",isAuthenticated,authorizedRole("admin"),searchStudentByRollNo)

export default router