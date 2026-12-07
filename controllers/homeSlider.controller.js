import HomeSliderModel from "../models/homeSlider.model.js";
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

export async function addHomeSlide(request, response) {
  try {
    let slide = new HomeSliderModel({
      images: imageArr
    })
    if(!slide){
      return response.status(500).json({
         message:"Slide not created",
         error:true,
         success:false
      })
    }

    slide = await slide.save();
    imageArr = [];

    return response.status(200).json({
      message: "Slide Created",
      error:false,
      success:true,
      slide:slide
    })
    
  } catch (error) {
   return response.status(500).json({
     success:false,
     error:true,
     message: error.message || error
   }) 
  }  
}

export async function deleteSlide(request, response) {
  const slide = await HomeSliderModel.findById(request.params.id);
  const images = slide.images;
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

  const deleteSlide = await HomeSliderModel.findByIdAndDelete(request.params.id);
  if(!deleteSlide){
    return response.status(404).json({
      message:"Slider Not found",
      success:false,
      error:true
    })
  }

  return response.status(200).json({
    message:"Slider deleted",
    success:true,
    error:false
  })
}


export async function updateSlide(request, response) {
  try {
    const slide = await HomeSliderModel.findByIdAndUpdate(
      request.params.id,
      {
        images:imageArr.length > 0 ? imageArr[0] : request.body.images
      },
      {new: true}
    )
    if(!slide){
     return response.status(404).json({
       message:"Slider can not be updated",
       success:false,
       error:true
     })
    }
    return response.status(200).json({
     message:"Slider updated",
     success:true,
     error:false,
     slide:slide
   })
    
  } catch (error) {
    return response.status(500).json({
     success:false,
     error:true,
     message: error.message || error
   })   
  }
  
}

export async function getHomeSlides(request, response) {
  try {
     const slides = await HomeSliderModel.find();

     if(!slides){
      return response.status(404).json({
        message:"Slides not found",
        error: true,
        success: false
      })
     }
    return response.status(200).json({
      error: false,
      success: true,
      data: slides
    })

  } catch (error) {
    return response.status(500).json({
     success:false,
     error:true,
     message: error.message || error
   }) 
  }
}

export async function getSlide(request, response) {
  try {
    const slide = await HomeSliderModel.findById(request.params.id);

    if(!slide){
      response.status(500).json({
        message:"The slide with the given ID was not found.",
        error: true,
        success: false
      })
    }
    return response.status(200).json({
       error: false,
       success: true,
       slide: slide
    })    
  } catch (error) {
   return response.status(500).json({
     success:false,
     error:true,
     message: error.message || error
   })  
  }
  
} 