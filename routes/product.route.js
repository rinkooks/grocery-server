import {Router} from 'express';
import auth from '../middlewares/auth.js';
import adminAuth from "../middlewares/adminAuth.js";
import upload from "../middlewares/multer.js";
import { createProduct, deleteMultipleProducts, deleteProduct, filters, getAllFeaturedProducts, getAllProducts, getAllProductsByCatId, getAllProductsByCatName, getAllProductsByPrice, getAllProductsByRating, getAllProductsCount, getProduct, removeImageFromCloudinary, searchProductController, sortBy, updateProduct, uploadImages } from '../controllers/product.controller.js';

const productRouter = Router();

productRouter.post("/uploadImages", auth, adminAuth, upload.array('images'), uploadImages);
productRouter.post('/create', auth, adminAuth, createProduct);
productRouter.get('/getAllProducts', auth, adminAuth, getAllProducts);
productRouter.get('/getAllProductsByCatId/:id', auth, adminAuth, getAllProductsByCatId);
productRouter.get('/getAllProductsByCatName', auth, adminAuth, getAllProductsByCatName);
productRouter.get('/getAllProductsByPrice', auth, adminAuth, getAllProductsByPrice);
productRouter.get('/getAllProductsByRating', auth, adminAuth, getAllProductsByRating);
productRouter.get('/getAllProductsCount', auth, adminAuth, getAllProductsCount);
productRouter.get('/getAllFeaturedProducts', auth, adminAuth, getAllFeaturedProducts);
productRouter.delete('/deleteImage', auth, adminAuth, removeImageFromCloudinary);
productRouter.delete('/deleteMultiple', auth, adminAuth, deleteMultipleProducts);
productRouter.delete('/:id', auth, adminAuth, deleteProduct);
productRouter.get('/:id', getProduct);
productRouter.put('/updateProduct/:id', auth, adminAuth, updateProduct);


productRouter.post('/filters', filters);
productRouter.post('/sortBy', sortBy);
productRouter.post('/search/get', searchProductController);

export default productRouter;