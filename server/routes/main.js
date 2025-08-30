const express = require("express")
const router = express.Router()
const Post =  require("../models/Post")


//get///
router.get('/',async (req,res)=>{
    try{
    const locals = {
    description:"making website using nodejs express and mongodb",
    title:"nodejs blog"
    }
    let perPage =3;
    let page = req.query.page || 1;//if the query is given otherwise the value is 1

    const data= await Post.aggregate({$sort:{createdAt:-1 }})
    .skip(perPage*page-perPage)
    .limit(perPage)
    .exec();

    const count = await Post.countDocuments();
    const nextPage = parseInt(page)+1;
    const hasNextPage=nextPage<=Math.ceil(count/perPage);//boolean value
    
// console.log("Page:", page);
// console.log("PerPage:", perPage);
// console.log("Skip:", perPage * page - perPage);

     res.render("index",{
        locals,
        data,
        current:page,
        nextPage:hasNextPage? nextPage:null,
         currentRoute:"/"})
        


 }catch(error){
    console.log(error)
 }
 })

//get//post:id
router.get("/post/:id", async (req,res)=>{
   try{
    const slug = req.params.id//find the id from the url and store in the slug varible
    
    const data =await Post.findById(slug);//it will find the document from the id give by the slug... the document is stored in the data 
     const locals = {
    description:"making website using nodejs express and mongodb",
    title: data.title
    }
    res.render("post",{locals,
      data,
      currentRoute:"/post/:id"

    }) //the data is render to the post ejs


   }catch(error){
      console.log(error)
   }
})


//post//search
router.post("/search", async (req,res)=>{
   try{
     const locals = {
      description:"making website using nodejs express and mongodb",
      title: "search"
    }
    let searchTerm = req.body.searchTerm;
    const searchNoSpecialChar=searchTerm.replace(/[^a-zA-Z0-9]/g,"")
    const data = await Post.find({
      $or:[//or is the mongodb logical operator which decide in the below conditions
         {
            title:{$regex:new RegExp(searchNoSpecialChar,'i')}//'i' makes it case Insensitive
         },
         {
            body:{$regex:new RegExp(searchNoSpecialChar,'i')}
         },

      ]
    })

    res.render("search",{locals,data}) 

   }catch(error){
      console.log(error)
   }
})


router.get("/about",(req,res)=>{
   res.render("about",{
      currentRoute:"/about"
   })
})

// function insertPostData () {
//   Post.insertMany([
//     {
//       title: "Building APIs with Node.js",
//       body: "Learn how to use Node.js to build RESTful APIs using frameworks like Express.js"
//     },
//     {
//       title: "Deployment of Node.js applications",
//       body: "Understand the different ways to deploy your Node.js applications, including on-premises, cloud, and container environments..."
//     },
//     {
//       title: "Authentication and Authorization in Node.js",
//       body: "Learn how to add authentication and authorization to your Node.js web applications using Passport.js or other authentication libraries."
//     },
//     {
//       title: "Understand how to work with MongoDB and Mongoose",
//       body: "Understand how to work with MongoDB and Mongoose, an Object Data Modeling (ODM) library, in Node.js applications."
//     },
//     {
//       title: "build real-time, event-driven applications in Node.js",
//       body: "Socket.io: Learn how to use Socket.io to build real-time, event-driven applications in Node.js."
//     },
//     {
//       title: "Discover how to use Express.js",
//       body: "Discover how to use Express.js, a popular Node.js web framework, to build web applications."
//     },
//     {
//       title: "Asynchronous Programming with Node.js",
//       body: "Asynchronous Programming with Node.js: Explore the asynchronous nature of Node.js and how it allows for non-blocking I/O operations."
//     },
//     {
//       title: "Learn the basics of Node.js and its architecture",
//       body: "Learn the basics of Node.js and its architecture, how it works, and why it is popular among developers."
//     },
//     {
//       title: "NodeJs Limiting Network Traffic",
//       body: "Learn how to limit netowrk traffic."
//     },
//     {
//       title: "Learn Morgan - HTTP Request logger for NodeJs",
//       body: "Learn Morgan."
//     },
//   ])
// }

// insertPostData();


module.exports = router;