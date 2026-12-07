import CategoryModel from "../models/category.model.js";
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

export async function removeImageFromCloudinary(request, response) {
  try {
    const imgUrl = request.query.img;
    const imageName = imgUrl.split("/").pop().split(".")[0];
    const res = await cloudinary.uploader.destroy(imageName);
    return response.status(200).json(res);

  } catch (error) {
    return response.status(500).json({
      error: true,
      message: error.message
    });
  }
}

export async function createCategory(request, response) {
   try {
     let category = new CategoryModel({
        name:request.body.name,
        images:imageArr
     });

    if(!category){
      return response.status(500).json({
        message: "Category not created",
        error: true,
        success:false 
      })  
    }    
    category = category.save();
    imageArr = [];

    return response.status(200).json({
       message: "Category created Succesfully",
       error: false,
       success:true,
       category:category 
    }) 
    
   } catch (error) {
    return response.status(500).json({
      success:false,
      error:true,
      message: error.message || error
    }) 
   } 
}

export async function getCategories(request, response){
    try{
      const categories = await CategoryModel.find();

      return response.status(200).json({
        error:false,
        success:true,
        categories:categories
      })
        
    } catch (error) {
     return response.status(500).json({
      success:false,
      error:true,
      message: error.message || error
    })    
   }
}

export async function getCategory(request, response) {
  try {
    const category = await CategoryModel.findById(request.params.id);

    if(!category){
      response.status(500).json({
        message:"The category with the given ID was not found.",
        error: true,
        success: false
      })
    }
    return response.status(200).json({
       error: false,
       success: true,
       category: category
    })    
  } catch (error) {
   return response.status(500).json({
     success:false,
     error:true,
     message: error.message || error
   })  
  }
  
} 

export async function deleteCategory(request, response) {
  const category = await CategoryModel.findById(request.params.id);
  const images = category.images;
  let img = "";
  for(img of images){
    const imgUrl = img;
    const urlArr = imgUrl.split("/");
    const image = urlArr[urlArr.length - 1];
    const imageName = image.split(".")[0];
    if(imageName){
      const res = await cloudinary.uploader.destroy(
        imageName,
        (error, result)=>{
          
        })
    }
  }
  const deleteCategory = await CategoryModel.findByIdAndDelete(request.params.id);
  if(!deleteCategory){
    return response.status(404).json({
      message:"Category Not found",
      success:false,
      error:true
    })
  }
  return response.status(200).json({
    message:"Category deleted",
    success:true,
    error:false
  })
}

export async function updateCategory(request, response) {
  try {
    const category = await CategoryModel.findByIdAndUpdate(
      request.params.id,
      {
        name:request.body.name,
        images:imageArr.length > 0 ? imageArr[0] : request.body.images
      },
      {new: true}
    )
    if(!category){
     return response.status(404).json({
       message:"category can not be updated",
       success:false,
       error:true
     })
    }
    return response.status(200).json({
     message:"category updated successfully",
     success:true,
     error:false,
     category: category
   })    
  } catch (error) {
    return response.status(500).json({
     success:false,
     error:true,
     message: error.message || error
   })   
  }  
}


