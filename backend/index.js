const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt= require('jsonwebtoken');
const userModel=require('./Schemas/userSchema')
const foodModel = require('./Schemas/foodSchema');
const trackModel=require('./Schemas/trackSchema');
require('dotenv').config();
const helmet= require('helmet')
const limiter = require('express-rate-limit')
const cors=require('cors');




//Creating a Server  eyJhbGciOiJIUzI1NiJ9.bWF0aGlAZ21haWwuY29t.IdMRSX7YFVDK_wo497YAq8vVxaHtHBBCrrxbw-z1-Os

const app=express();
app.use(express.json())
app.use(helmet())
app.use(cors())

const rateLimit=limiter.rateLimit({
    windowMs:5*60*1000,
    limit:25,
    message:"Please try after 5 minutes"
})
app.use("/login",rateLimit)
app.use("/register",rateLimit)

//
function middleware(req,res,next){
    let auth=req.headers.authorization;
    if(!auth){
        res.status(401).send({"message":"Unauthorized User"})
    }
    else{
        let token= auth.split(" ")[1];
        if(!token){
            res.status(401).send({"message":"Unauthorized user"})
        }
        else{
            jwt.verify(token,process.env.secret_key,(err,success)=>{
                if(success){
                    req.user=success;
                    console.log(success)
                    next()
                }
                else{
                    res.status(401).send({"message":"Invalid token"})
                }
            })
        }
    }
}
//Auth Middleware
function AuthMiddleware(req,res,next){
    if(req.user.role != "admin"){
        res.status(401).send("only Admins are Allowed")
    }
    else{
        next()
    }
}

//Register Endpoint
app.post('/register', async (req, res) => {
    try {
        const userCred = req.body;
        userCred.password = await bcrypt.hash(userCred.password, 10);
        await userModel.create(userCred);
        res.status(201).send({ message: "User Created Successfully" });
    } catch (err) {
        const message = err.code === 11000 ? "Email already registered"
            : Object.values(err.errors || {})[0]?.message || "Registration failed";
        res.status(400).send({ message });
    }
});

//login Endpoint
app.post("/login",async(req,res)=>{
  let userCred=req.body;
  try{
    let data= await userModel.findOne({email:userCred.email})
    if(!data){
        res.send({"message":"User not Found"})
        console.log(data)
    }
    else{
        bcrypt.compare( userCred.password,data.password,(err,success)=>{
            if(success){
                jwt.sign({id:data._id,role:data.role,email:data.email},process.env.secret_key,(err,token)=>{
                    if(token){
                        res.send({"message":"User Login Success","Token":token})
                    }
                })
            }
            else{
                res.send({"message":"Incorrect Password"})
            }
        })
    }
  }
  catch(err){
    console.log(err)
  }
})

//Foods endpoint
app.get('/foods',middleware,async(req,res)=>{
    try{
        let data= await foodModel.find()
        res.send(data)
    }
    catch(err){
        res.send(err)
    }
})
//Searching a specific food

app.get("/foods/:name",middleware,async (req,res)=>{
   let userFood = req.params.name
   try{
   let data = await foodModel.find({ name: { $regex: userFood, $options: 'i' } });
   res.status(200).send(data);
    if(!data){
        res.send(404).send({"message":"Food Item Not Found"})
    }
    else{
        res.status(200).send(data)
    }
}
   catch(err){
    res.status(500).send({"message":"server failed to load"})
    console.log(err)

   }
})

//user adding food data into track
app.post("/addfoodTrack",middleware,async (req,res)=>{
    let userData=req.body;
    try{
        let data = await trackModel.create(userData);
        res.status(201).send({"message":"Food Item added To Your Track"})
    }
    catch(err){
        res.status(500).send({"message":"Server failed to load"})
        console.log(err)
    }
})

//Tracking my food i have eaten
app.get("/mytrack/:id",middleware,async(req,res)=>{
   let userId = req.params.id;

   try{
    let data= await trackModel.findOne({userId:id})
    res.status(200).send(data)
   }
    catch(err){
        res.status(500).send({"message":"Server failed to load"})
        console.log(err)
    }
})

//Getting track data on a specific date
app.get("/mytrack/:id/:date",middleware, async(req,res)=>{
    let id=req.params.id;
    let userDate=new Date(req.params.date);
    let stringDate=userDate.getDate()+"/"+(userDate.getMonth()+1)+"/"+userDate.getFullYear();

    try{
        let data = await trackModel.find({ userId: id, date: stringDate }).populate('userId').populate('foodId');
        res.status(200).send(data);
    }
    catch(err){
        console.log(err);
        res.status(500).send({"message":"Server failed to load"});
    }
})

//Users Endpoint
app.get("/users",middleware,AuthMiddleware,async(req,res)=>{
    try{
        let data =await userModel.find()
        res.status(200).send(data)
    }
     catch(err){
        console.log(err);
        res.status(500).send({"message":"Server failed to load"});
    }
})

app.post("/addFood",middleware,AuthMiddleware,async(req,res)=>{
    let foodData=req.body;
    try{
        let data=await foodModel.create(foodData);
        res.status(201).send({"message":"Food added succesfully"})
    }
     catch(err){
        console.log(err);
        res.status(500).send({"message":"Server failed to load"});
    }
    
})


//Connecting to Database
mongoose.connect(process.env.MONGO_URI)
.then(()=>console.log("Connected to Database"))
.catch((err)=>console.log(err));

//Assigning a port Number
app.listen(process.env.port,()=>{
    console.log('Server is running on port 3000');
})
