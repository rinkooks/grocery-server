import HomeSliderModel from "../models/homeSlider.model.js";
import { v2 as cloudinary } from 'cloudinary';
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
