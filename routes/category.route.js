import {Router} from 'express';
import auth from '../middlewares/auth.js';
import adminAuth from "../middlewares/adminAuth.js";
import upload from "../middlewares/multer.js";
import { createCategory, deleteCategory, getCategories, getCategory, removeImageFromCloudinary, updateCategory, uploadImages } from '../controllers/category.controller.js';


const categoryRouter = Router();
categoryRouter.post("/uploadImages", auth, adminAuth, upload.array('images'), uploadImages);
categoryRouter.delete('/deleteImage', auth, adminAuth, removeImageFromCloudinary);
categoryRouter.post('/add', auth, adminAuth, createCategory);
categoryRouter.get('/', getCategories);
categoryRouter.get('/:id', getCategory);
categoryRouter.delete('/:id', auth, adminAuth, deleteCategory);
categoryRouter.put('/:id', auth, adminAuth, updateCategory);

export default categoryRouter;