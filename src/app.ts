import dotenv from "dotenv"
import express from "express" 


import {authRouter } from "./routes/authRoute.js"
// we can use alias 
import {connectDB} from "./db/connectDB.js"
//error1:  during importing it giving me many errors like 
// ts extention , allow importing in tsconfig.json

//  finally i understand the error and it's solution 
// we can easily import js file which is what ts is converted into 
// and i am using tsc -b which will convert all ts to js files 
// now the node will run files inside dist folder which are js so 
// i just i have care about relatvie part and a small change in file extentsion 
// which from .ts to .js and it will work perfectly 

const app = express() 

app.use(express.json())
// Load environment variables at the start of the application
// error2 : here I put this as argument in app.use() 
dotenv.config()

// Request handler 
// use excalidraw for controllers flow and start from there
app.get("/" , (_, res) => { 
    res.json({msg: "Hello World, I am Raja Rana"})
})


app.use("/api/auth", authRouter)
// error4: I was using app.get instead of app.use 

// error3: I replace the arguments 
app.listen(3000, () => { 
    connectDB()
    console.log("server is connected at port 3000")
} )