import {Router} from 'express';
import { authWithGoogle, changePasswordControllerOTP, forgotPasswordController, loginUserController, logoutController, registerUserController, resendOtpController, verifyEmailController, verifyForgotPasswordController } from '../controllers/user.controller.js';
import auth from '../middlewares/auth.js';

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

export default userRouter; 