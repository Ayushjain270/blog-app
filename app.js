require('dotenv').config();

const express = require("express")
const app = express();
const PORT = 5000 || process.env.PORT
const expressLayouts = require("express-ejs-layouts")
const methodOverride = require("method-override")
const connectDB= require("./server/config/db.js")
const cookieParser = require('cookie-parser')
const MongoStore = require("connect-mongo");
const session =require('express-session')
const {isActiveRoute} = require("./server/helpers/routeHelpers")
//connect to db
connectDB()


app.use(express.static('public'));

//templating engine
app.use(expressLayouts)
app.set('layout','./layouts/main')
app.set('view engine','ejs')




app.use(express.urlencoded({extended:true}))
app.use(express.json());
app.use(cookieParser())
app.use(methodOverride("_method"))

app.locals.isActiveRoute =isActiveRoute
app.use(session({
    secret:"keyboard cat",
    resave:false,
    saveUninitialized:true,
    store:MongoStore.create({
        mongoUrl:process.env.MONGODB__URL
    })
}))

app.use("/",require("./server/routes/main"))

app.use("/",require("./server/routes/admin"))

app.listen(PORT,()=>{
    console.log(`App listening on the port ${PORT}`)
})