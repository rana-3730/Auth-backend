import express from "express";
import { signup ,login , logout , verifyEmail, checkAuth, resetPassword, generateHash} from "../controllers/authController.js";
import cookieParser from "cookie-parser"


export const authRouter = express.Router()

authRouter.post("/signup" , signup)
authRouter.post("/verify-email", verifyEmail)
authRouter.post("/login", login)
authRouter.post("/logout", logout)
authRouter.post("/hash", generateHash )
authRouter.post("/reset/:hash", resetPassword) // /:hash

// I don't know how to use it let's see docs
authRouter.use(cookieParser()) 

authRouter.get("/check" , checkAuth)

 
// why it's not working wiht export router 
// now working with small change in  3rd line implementation 