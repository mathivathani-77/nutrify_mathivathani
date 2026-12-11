const mongoose = require('mongoose');

let userSchema = mongoose.Schema({
    name:{
        type:String,
        required:[true, "Name is required"],
        minLength:[3,"Atleast 3 char Needed In Name"]
    },
    Age:{
        type:Number,
        required:[true,"Age is required"],
        min:[16, "Age should be atleast 16"]
    },
    email:{
        type:String,
        unique:[true, "Email already registered"]
    },
    password:{
        type:String,
        required:[true,"Password is required"],
        minLength:[8, "Min 8 char are required"]
    },
    height:{
        type:Number,
        required:[true,"Height field is mandatory"],
    },
    weight:{
        type:Number,
        required:[true,"Weight field is mandatory"]
    },
    role:{
        type:String, 
        required:[true,"Role field is required"],
        enum:["user","admin"]
    }
},{timestamps:true})

let userModel=mongoose.model("Users",userSchema);

module.exports = userModel;
