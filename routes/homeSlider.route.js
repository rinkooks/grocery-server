import { Router } from "express";
import auth from '../middlewares/auth.js';
import upload from "../middlewares/multer.js";
import { removeImageFromCloudinary, uploadImages } from "../controllers/homeSlider.controller.js";
import adminAuth from "../middlewares/adminAuth.js";

const homeSliderRouter = Router();

homeSliderRouter.post("/uploadImages", auth, adminAuth, upload.array('images'), uploadImages);
homeSliderRouter.delete('/deleteImage', auth, adminAuth, removeImageFromCloudinary);

export default homeSliderRouter;