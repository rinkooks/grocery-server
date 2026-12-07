import mongoose from "mongoose";

const categorySchema = mongoose.Schema({
    name:{
        type:String,
        required:true,
        trim:true
    },
    images:[
        {
         type:String   
        }
    ]
}, {timestamps:true});

const CategoryModel = mongoose.model('Category', categorySchema);

export default CategoryModel;