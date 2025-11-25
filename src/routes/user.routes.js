import { Router } from 'express'
import { handleOAuthSuccess, loginUser, logoutUser, refreshAccessToken, registerUser } from '../controllers/user.controller.js'
import { imageUpload } from '../middlewares/multer.middleware.js'
import { verifyJWT } from '../middlewares/auth.middleware.js'
import passport from "passport"; 


const router = Router()

router.route("/register").post(imageUpload.single("avatar"), registerUser)

router.route("/login").post(loginUser)

// private routes

router.route("/logout").post(verifyJWT, logoutUser)
router.route("/refresh-token").post(refreshAccessToken)

// Google Auth
router.get("/auth/google", passport.authenticate("google", { scope: ["profile", "email"] }));
router.get("/auth/google/callback", passport.authenticate("google", { session: false }), handleOAuthSuccess);

// GitHub Auth
router.get("/auth/github", passport.authenticate("github", { scope: ["user:email"] }));
router.get("/auth/github/callback", passport.authenticate("github", { session: false }), handleOAuthSuccess);

// LinkedIn Auth
router.get("/auth/linkedin", passport.authenticate("linkedin", { scope: ["r_emailaddress", "r_liteprofile"] }));
router.get("/auth/linkedin/callback", passport.authenticate("linkedin", { session: false }), handleOAuthSuccess);

export default router