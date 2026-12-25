import ProductModel from "../models/product.model.js";
import { v2 as cloudinary } from 'cloudinary';
import { error } from "console";
import fs from 'fs';

cloudinary.config({
    cloud_name:process.env.cloudinary_Config_Cloud_Name,
    api_key:process.env.cloudinary_Config_api_key,
    api_secret:process.env.cloudinary_Config_api_secret,
    secure:true
})

// image upload

var imageArr = [];

export async function uploadImages(request, response) {
   try {
    imageArr = [];

    const images = request.files;

    const option = {
        use_filename:true,
        unique_filename:false,
        overwrite:false
    }

    for(let i=0; i<images.length; i++){
       const img = await cloudinary.uploader.upload(
          images[i].path,
          option,
          function(error, result){
             imageArr.push(result.secure_url);
             fs.unlinkSync(`uploads/${request.files[i].filename}`)
          }
       )  
    }

    return response.status(200).json({
        images:imageArr
    })

   } catch (error) {
     return response.status(500).json({
      success:false,
      error:true,
      message: error.message || error
    }) 
   }
}

// create product

export async function createProduct(request, response) {
   try {
     let product = new ProductModel({
        name:request.body.name,
        description:request.body.description,
        images:imageArr,
        brand:request.body.brand,
        price:request.body.price,
        oldPrice:request.body.oldPrice,
        catName:request.body.catName,
        catId:request.body.catId,
        category:request.body.category,
        stock:request.body.stock,
        rating:request.body.rating,
        isFeatured:request.body.isFeatured,
        discount:request.body.discount
     })
     product = await product.save();

     if(!product){
        response.status(500).json({
          error:true,
          success:false,
          message:"Product not Created"  
        })
     }

     imageArr = [];
     return response.status(200).json({
        message:"Product created successfully",
        error:false,
        success:true,
        product:product
     })
    
   } catch (error) {
    return response.status(500).json({
     success:false,
     error:true,
     message: error.message || error
   }) 
   } 
}

// get products 

export async function getAllProducts(request, response) {
   try {
    const {page, limit} = request.query;
    const totalProducts = await ProductModel.find();

    const products = await ProductModel.find().sort({createdAt:-1}).skip((page -1) * limit).limit(parseInt(limit));
    const total = await ProductModel.countDocuments(products);
    if(!products){
       return response.status(400).json({
         error:true,
         success:false
       }) 
    }
    return response.status(200).json({
        error:true,
        success:false,
        products:products,
        total:total,
        page:parseInt(page),
        totalPages:Math.ceil(total/limit),
        totalCount:totalProducts?.length,
        totalProducts:totalProducts
    });
    
   } catch (error) {
    return response.status(500).json({
     success:false,
     error:true,
     message: error.message || error
   }) 
   } 
}

// get all products by category Name    

export async function getAllProductsByCatName(request, response) {
   try {
     const page = parseInt(request.query.page) || 1;
     const perPage = parseInt(request.query.perPage) || 1000;

     const totalPosts = await ProductModel.countDocuments();
     const totalPages = Math.ceil(totalPosts / perPage);
     if(page > totalPages){
        return response.status(404).json({
           message:"Page not found",
           success:false,
           error:true
        })
     }
    const products = await ProductModel.find({
        catName:request.query.catName
    }).populate("category").skip((page - 1) * perPage).limit(perPage).exec();
    
    if(!products){
      return response.status(500).json({
        error:true,
        success:false
      })
    }

    return response.status(200).json({
        error:false,
        success:true,
        products:products,
        totalPages:totalPages,
        page:page
    })

   } catch (error) {
    return response.status(500).json({
     success:false,
     error:true,
     message: error.message || error
   }) 
   } 
}


// Get all products by Category ID

export async function getAllProductsByCatId(request, response) {
  try {
    const { id } = request.params;
    // Validate category ID
    if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
      return response.status(400).json({
        error: true,
        success: false,
        message: "Invalid Category ID"
      });
    }
    // Pagination
    const page = Math.max(parseInt(request.query.page) || 1, 1);
    const limit = Math.max(parseInt(request.query.limit) || 50, 1);
    const skip = (page - 1) * limit;
    // Find total products of selected category
    const total = await ProductModel.countDocuments({
      catId: id
    });

    // Get category products
    const products = await ProductModel.find({
      catId: id
    })
      .populate("category")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return response.status(200).json({
      error: false,
      success: true,
      products: products,
      total: total,
      page: page,
      totalPages: Math.ceil(total / limit),
      totalCount: total
    });

  } catch (error) {
    return response.status(500).json({
      error: true,
      success: false,
      message: error.message
    });
  }
}

// get products by price

export async function getAllProductsByPrice(request, response) {
   let productList = [];
   const page = Math.max(parseInt(request.query.page) || 1, 1);
   const limit = Math.max(parseInt(request.query.limit) || 50, 1);
   const total = await ProductModel.countDocuments();
   
   if(request.query.catId !=="" && request.query.catId !== undefined){
      const productListArr = await ProductModel.find({
         catId:request.query.catId
      }).populate("category");
   }

   const filterProducts = productList.filter((product)=>{
      if(request.query.minPrice && product.price < parseInt(+request.query.minPrice)){
         return false;
      }
      if(request.query.maxPrice && product.price < parseInt(+request.query.maxPrice)){
         return false;
      }
      return true
   })
   return response.status(200).json({
      error:false,
      success:true,
      products:filterProducts,
      totalPages:0,
      page: page,
   })
}

// get all products by rating

export async function getAllProductsByRating(request, response) {
   try {
      const page = parseInt(request.query.page) || 1;
     const perPage = parseInt(request.query.perPage) || 1000;

     const totalPosts = await ProductModel.countDocuments();
     const totalPages = Math.ceil(totalPosts / perPage);
     if(page > totalPages){
        return response.status(404).json({
           message:"Page not found",
           success:false,
           error:true
        })
     } 

     let products = [];
     if(request.query.catId !== undefined){
      products = await ProductModel.find({
         rating:request.query.rating,
         catId: request.query.catId
      }).populate("category").skip((page -1) * perPage)
        .limit(perPage)
        .exec()
     }

     if(!products){
      response.status(500).json({
         error:true,
         success:false
      })
     }
     return response.status(200).json({
         error:false,
         success:true,
         products:products,
         totalPages: totalPages,
         page:page
      })
      
   } catch (error) {
    return response.status(500).json({
     success:false,
     error:true,
     message: error.message || error
   })  
   }
}

// get all products count

export async function getAllProductsCount(request, response) {
   try {
      const productsCount = await ProductModel.countDocuments();
      if(!productsCount){
         return response.status(500).json({
            error:true,
            success:false
         })
      }
      return response.status(200).json({
         error:false,
         success:true,
         productsCount: productsCount
      })
      
   } catch (error) {
     return response.status(500).json({
     success:false,
     error:true,
     message: error.message || error
   })   
   }
}

// get all featured products

export async function getAllFeaturedProducts(request, response) {
   try {
     const products = await ProductModel.find({
      isFeatured:true
     }).populate("category");

    if(!products){
      return response.status(500).json({
         error:true,
         success:false
      })
    }
    return response.status(200).json({
         error:false,
         success:true,
         products: products
      }) 
      
   } catch (error) {
     return response.status(500).json({
     success:false,
     error:true,
     message: error.message || error
   })   
   }
}

// delete Products

export async function deleteProduct(request, response) {   
   const product = await ProductModel.findById(request.params.id).populate("category");

   if(!product){
   return response.status(404).json({
      message:"Product not found",
      error:true,
      success:false
   })
   }
   const images = product.images;
   let img = "";
   for(img of images){
      const  imgUrl = img;
      const urlArr = imgUrl.split("/");
      const image = urlArr[urlArr.length -1];

      const imageName = image.split(".")[0];

      if(imageName){
         cloudinary.uploader.destroy(imageName, (error, result)=>{
            console.log(error);
         })
      }
   }
   const deleteProduct = await ProductModel.findByIdAndDelete(request.params.id);   
  if(!deleteProduct){
   return response.status(404).json({
      message:"Product not deleted",
      error:true,
      success:false
   })
   }
   return response.status(200).json({
      message:"Product deleted",
      error:false,
      success:true
   })
}

// delete multiple Products

export async function deleteMultipleProducts(request, response) {
   const { ids } = request.body;
   if(!ids || !Array.isArray(ids)){
      return response.status(400).json({
         error:true,
         success:false,
         message:"Invalid Input"
      })
   }

   for(let i=0; i< ids.length; i++){
      const product = await ProductModel.findById(ids[i]);

      const images = product.images;
      let img = "";

      for(img of images){
      const  imgUrl = img;
      const urlArr = imgUrl.split("/");
      const image = urlArr[urlArr.length -1];

      const imageName = image.split(".")[0];

      if(imageName){
         cloudinary.uploader.destroy(imageName, (error, result)=>{
            console.log(error);
         })
       }
      }
   }

   try {
      await ProductModel.deleteMany({
         _id:{$in:ids}
      });
      return response.status(200).json({
         message:"Product delete successfully",
         error:false,
         success:true
      }) 
      
   } catch (error) {
    return response.status(500).json({
      success:false,
      error:true,
      message: error.message || error
      })    
   }
}

// get single product

export async function getProduct(request, response) {
   try {
     const product = await ProductModel.findById(request.params.id).populate("category");

     if(!product){
      return response.status(404).json({
         message:"The Product is not found",
         error:true,
         success:false
      })
      }
      return response.status(200).json({         
         error:false,
         success:true,
         product:product
      })
      
   } catch (error) {
     return response.status(500).json({
      success:false,
      error:true,
      message: error.message || error
      })   
   }
}

// remove image from cloudinary

export async function removeImageFromCloudinary(request, response) {
  try {
    const imgUrl = request.query.img;
    if (!imgUrl) {
      return response.status(400).json({
        error: true,
        message: "Image URL is required"
      });
    }
    const imageName = imgUrl.split("/").pop().split(".")[0];
    const res = await cloudinary.uploader.destroy(imageName);
    return response.status(200).json(res);
  } catch (error) {
    console.log("Delete Image Error:", error);
    return response.status(500).json({
      error: true,
      message: error.message
    });
  }
}

// update product

export async function updateProduct(request, response) {
  try {
   const product = await ProductModel.findByIdAndUpdate({
      name:request.body.name,
      description:request.body.description,
      images:request.body.images,
      brand:request.body.brand,
      price:request.body.price,
      oldPrice:request.body.oldPrice,
      catName:request.body.catName,
      catId:request.body.catId,
      category:request.body.category,
      stock:request.body.stock,
      rating:request.body.rating,
      isFeatured:request.body.isFeatured,
      discount:request.body.discount  
   },{new:true});

   if(!product){
   return response.status(404).json({
      message:"The Product can not be updated",
      error:true,
      success:false
   })
   }

   imageArr = [];
   return response.status(200).json({
      message:"Product is updated",
      error:false,
      success:true     
   })
   
  } catch (error) {
   return response.status(500).json({
      success:false,
      error:true,
      message: error.message || error
   })  
  } 
}

// filter products

export async function filters(request, response) {
  const {catId, minPrice, maxPrice, rating, page, limit} = request.body;
  
  const filters = {}

  if(catId?.length){
   filters.catId = {$in:catId}
  }
  if(minPrice || maxPrice){
   filters.price = {$gte: +minPrice || 0, $lte: +maxPrice || Infinity};
  }

  if(rating?.length){
    filters.rating = {$in:rating}
  }

  try {
   const products = await ProductModel.find(filters).populate("category")
   .skip((page-1) * limit).limit(parseInt(limit));

   const total = await ProductModel.countDocuments();

   return response.status(200).json({
      error:false,
      success:true,
      products:products,
      total:total,
      page:parseInt(page),
      totalPages:Math.ceil(total / limit)
   })
   
  } catch (error) {
   return response.status(500).json({
      success:false,
      error:true,
      message: error.message || error
      }) 
  }
}

// Sort function
const sortItems = (products, sortBy, order) =>{
   return products.sort((a, b)=>{
       if(sortBy === 'name'){
         return order === 'asc'
         ? a.name.localeCompare(b.name)
         : b.name.localeCompare(a.name);
       }
       if(sortBy === 'price'){
         return order === 'asc' ? a.price - b.price : b.price - a.price;
       }
      return 0; 
   });
}; 

export async function sortBy(request, response) {
   const {products, sortBy, order} = request.body;
   const sortedItems = sortItems([...products?.products], sortBy, order);
   return response.status(200).json({
      error:false,
      success:true,
      products: sortItems,
      totalPages:0,
      page: 0

   })
}

export async function searchProductController(request, response) {
  try {
   const {query, page, limit} = request.body;

   if(!query){
      return response.status(400).json({
         error:true,
         success:false,
         message:"query is required"
      })
   }

   const products = await ProductModel.find({
      $or:[
         {name:{$regex: query, $option: "i"}},
         {brand:{$regex: query, $option: "i"}},
         {catName:{$regex: query, $option: "i"}}
      ]
   }).populate("category");

   const total = await products?.length;

   return response.status(200).json({
      error:false,
      success:true,
      products:products,
      total:total,
      page:parseInt(page),
      totalPages:1
   })
   
  } catch (error) {
   return response.status(500).json({
      success:false,
      error:true,
      message: error.message || error
      }) 
  } 
}
