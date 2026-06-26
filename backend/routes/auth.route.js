import express from "express"
import { completeProfile, getProfile, getUsers, login, logout, register, registerAdmin, updateProfile, verifyOtp } from "../controllers/auth.controller.js";
import { authorizedRole, isAuthenticated } from "../middlewares/isAuthenticated.middleware.js";
import validator from "../middlewares/validator.middleware.js";
import { loginSchema, profileSchema, registerSchema, updateProfileSchema, verifyOtpSchema } from "../utils/validate.js";

const router=express.Router();

router.post("/register",validator(registerSchema),register)
router.post("/verify-otp",validator(verifyOtpSchema),verifyOtp);
router.post("/complete-profile",isAuthenticated,validator(profileSchema),completeProfile);
router.post("/login",validator(loginSchema),login);
router.post("/register-admin",isAuthenticated,authorizedRole("admin"),validator(registerSchema),registerAdmin)

router.get("/me",isAuthenticated,getProfile);
router.put("/update-profile",isAuthenticated,validator(updateProfileSchema),updateProfile);
router.get("/users",isAuthenticated,authorizedRole("admin"),getUsers);
router.get("/logout",isAuthenticated,logout);

export default router;