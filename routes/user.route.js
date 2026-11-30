import {Router} from 'express';
import { authWithGoogle, changePasswordControllerOTP, forgotPasswordController, loginAdminController, loginUserController, logoutController, registerAdminController, registerUserController, resendOtpController, verifyEmailController, verifyForgotPasswordController } from '../controllers/user.controller.js';
import auth from '../middlewares/auth.js';
import adminAuth from "../middlewares/adminAuth.js";

const userRouter = Router();
userRouter.post('/register', registerUserController);

userRouter.post('/verifyEmail', verifyEmailController);
userRouter.post('/login', loginUserController);
userRouter.get('/logout', logoutController);
userRouter.post('/forgot-password', forgotPasswordController);
userRouter.post('/verify-forgot-password-otp', verifyForgotPasswordController);
userRouter.post('/forgot-password/change-password', changePasswordControllerOTP);
userRouter.post('/resend-otp', resendOtpController);
userRouter.post('/authWithGoogle', authWithGoogle);

userRouter.post("/admin/register-new", auth, adminAuth, registerAdminController);
userRouter.post("/admin/register", registerAdminController);
userRouter.post("/admin/login", loginAdminController);

export default userRouter; 