const express = require("express")
const router = express.Router()
const Post =  require("../models/Post")
const User =  require("../models/User")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
const adminLayout = "../views/layouts/admin"
const jwtSecret =process.env.JWT_SECRET



const authMiddleware = (req,res,next)=>{
    const token = req.cookies.token;
    
    if(!token){
        return res.status(401).json({message:"Unauthorized"})
    }
    try{
        const decoded = jwt.verify(token,jwtSecret)
        req.userId = decoded.userId
        next();

    }catch(error){
        res.status(401).json({message:"uantheroized"})
    }
}


router.get("/admin",(req,res)=>{
    try{
        const locals = {
    description:"making website using nodejs express and mongodb",
    title:"nodejs blog"
    }
    res.render("./admin/index",{
        locals,
        layout:adminLayout})
        
    }catch(error){
        console.log(error)
    }

    
})


router.post("/admin",async (req,res)=>{
    try{
        const {username,password} = req.body;
        const user = await User.findOne({username})
        if(!user){
            return res.status(401).json({message:"invalid credentials"})
        }
        const isPasswordValid =bcrypt.compare(password,user.password)
        
        

        if(!isPasswordValid){
            return res.status(401).json({message:"invalid credentials"})
        }
        const token = jwt.sign({userId:user._id},jwtSecret) 
        res.cookie("token",token,{httpOnly:true})
        res.redirect("/dashboard")


    }catch(error){
        console.log(error)
    }

    
})

router.get("/dashboard",authMiddleware,async (req,res)=>{

    try{

        const locals = {
    description:"making website using nodejs express and mongodb",
    title:"nodejs blog"
    }
        const data = await Post.find()
        res.render("./admin/dashboard",{
            locals,
            data,
            layout:adminLayout
        })

    }catch(error){
        console.log(error)
    }

    
})

//get -add
router.get("/add-post",authMiddleware,async (req,res)=>{

    try{

        const locals = {
    description:"add-post",
    title:"nodejs blog"
    }
        const data = await Post.find()
        res.render("./admin/add-post",{
            locals,
            layout:adminLayout
        })

    }catch(error){
        console.log(error)
    }

    
})

//post-add
router.post("/add-post",authMiddleware,async (req,res)=>{

  try{
    const newPost = new Post({
        title:req.body.title,
        body:req.body.body
    })

    await Post.create(newPost)
    res.redirect("/dashboard")

  }catch(error){
    console.log(error)
  }
    
})

router.get("/edit-post/:id",authMiddleware,async (req,res)=>{

    try{

        const locals = {
    description:"edit-post",
    title:"nodejs blog"
    }
    const data = await Post.findOne({_id:req.params.id})

       res.render("./admin/edit-post",{
        data,
        locals,
        layout:adminLayout})
        

    }catch(error){
        console.log(error)
    }

    
})



router.put("/edit-post/:id",authMiddleware,async (req,res)=>{

    try{
        await Post.findByIdAndUpdate(req.params.id,{
            title:req.body.title,
            body:req.body.body,
            updateAt:Date.now()
        })
      res.redirect("/dashboard");

    }catch(error){
        console.log(error)
    }

    
})

router.post("/register", async(req,res)=>{
    try{
        const {username,password} = req.body;
        const salt = await bcrypt.genSalt(10)
        console.log(salt)

        const hashedPassword = await bcrypt.hash(password,salt)
        console.log(hashedPassword)
        try{
            const user= await User.create({username,password:hashedPassword});
            res.status(201).json({message:"User created",user})
        }catch(error){
            if(error.code===11000){
                res.status(409).json({message:"usere already in use"})
            }else{
                res.status(500).json({message:"Internal server error"})
            }
        }
    }catch(error){
        console.log(error)
    }
})


router.delete("/delete-post/:id",authMiddleware,async (req,res)=>{

    try{
        await Post.deleteOne({_id:req.params.id})
        res.redirect('/dashboard')
    }catch(error){
        console.log(error)
    }
    
})


router.get("/logout",(req,res)=>{
    res.clearCookie("token");
    // res.json({messsage:"logout successfull"})
    res.redirect("/")
})



module.exports = router;

