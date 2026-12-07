import { Router } from "express";
import auth from '../middlewares/auth.js';
import upload from "../middlewares/multer.js";
import { addHomeSlide, deleteSlide, getHomeSlides, getSlide, removeImageFromCloudinary, updateSlide, uploadImages } from "../controllers/homeSlider.controller.js";
import adminAuth from "../middlewares/adminAuth.js";

const homeSliderRouter = Router();

homeSliderRouter.post("/uploadImages", auth, adminAuth, upload.array('images'), uploadImages);
homeSliderRouter.delete('/deleteImage', auth, adminAuth, removeImageFromCloudinary);
homeSliderRouter.post('/add', auth, adminAuth, addHomeSlide);
homeSliderRouter.get('/', getHomeSlides);
homeSliderRouter.delete('/:id', auth, adminAuth, deleteSlide);
homeSliderRouter.put('/:id', auth, adminAuth, updateSlide);
homeSliderRouter.get('/:id', getSlide);

export default homeSliderRouter;