// @ts-ignore 

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken"
import { generateTokenAndSetCookie } from "../utils/generateTokenAndSetCookie.js";
import crypto  from "crypto"
import { MailtrapClient } from "mailtrap";
import { UserModel } from "../db/models/user.model.js";



const client = new MailtrapClient({
    token : "e1175f8157cd8962000adce950071848"
})

const senderEmail = {name:"mailtrap test" , email:"hello@demomailtrap.co"}


// checkout how to work this without using @ts-ignore
// @ts-ignore
export const signup = async (req ,res) => { 
    const {email , password , name } = req.body; 
    
    try{
        if(!email || !password || !name){
            throw new Error("All fields are required")
                }
            const userAlreadyExits = await UserModel.findOne({email})

            console.log(userAlreadyExits)
  
            if(userAlreadyExits){
                return res.status(400).json({succes:false , msg:"user already exists" })
            }
            
            // generate random six digit string which will be used to verify user 
            const verificationToken = Math.floor(100000 + Math.random() * 900000).toString()

            console.log(verificationToken)

            let hashedPassword ; 

         try{
            hashedPassword =  await bcrypt.hash(password, 2)
            console.log(hashedPassword)

         }catch(error){
            
            console.log(error)
            res.json({msg:"some problems with hashing password "})
         }


            const user = new UserModel({
                email, 
                password:hashedPassword,
                name,
                verificationToken,
                verificationTokenExpiresAt : Date.now() + 24*60*60*1000 // 24 hours
            })
            
            console.log(user)

            await user.save()

              await client.send({
                from:senderEmail,
                to:[{email:"rajar120805@gmail.com"}],
                subject:"Your are signup please verify your email",
                text:"YOUR VERIFICATION CODE",
                html: `<h1>${verificationToken}</h1>`
              }).then(res => { 
                console.log("email has been sent"); 
                console.log(res.success)
              })
              .catch(console.error)

            return res.status(201).json({msg:"User created scucessfully ", user:{
                //@ts-ignore
                ...user._doc ,
                 password:undefined}})
           
       
    }catch(error){

        console.log(error)
        //@ts-ignore

        res.status(404).json({success:false,msg: "Something went wrong", message:error.msg })

    }


}

// @ts-ignore 
export const verifyEmail = async (req ,res) => { 
    // assume to get otp from frontend page 
    const {otp} = req.body 

    const timestamp = Date.now(); // Gets the current timestamp in milliseconds
    const dateObject = new Date(timestamp); // Creates a Date object from the timestamp

    console.log(dateObject.getDate());

    const user = await UserModel.findOne({verificationToken:otp})

    if(!user){
        return res.json({msg:"Invalid Otp"})
    }

    // @ts-ignore
    if( dateObject >  user.verificationTokenExpiresAt ){
        return res.json({msg:"Otp expires"})

    }


    // this does not remove verification fields from database 
     user.isVerified = true ;
     user.verificationToken = null; 
     user.verificationTokenExpiresAt = null
    await user.save()
    try{        
        const response = await client.send({
            from:senderEmail, 
            to : [{email:"rajar120805@gmail.com"}],
            subject:"Verification Success", 
            text:"you are verified ", 
            html:`<h2>your email is verified </h2>`
        })
        console.log("Success : email sended ")   
        console.log(response.success)
    }catch(error){
        console.log("something wrong happen here"); 
        //@ts-ignore
        console.log(error)

    }
        
    

    //@ts-ignore
    res.json({msg:"verified" , user:{...user._doc}})
}

// @ts-ignore 
export const login = async (req ,res) => { 
    const {email , password } = req.body ; 

    try {

    const userExits = await  UserModel.findOne({email })

    if(!userExits){ 
        return res.status(411).json({msg:"User not found"})
    }
    
    // verified logic here 
    // if not verified redirect him to verify email page 
    // if(!userExits.isVerified){
    //     return res.status(411).json({msg:" You are not verified"})
    // }
     const hashedPassword = userExits.password ; 

     if(!hashedPassword){
        return res.send("something went wrong ")
     }
     const isMatch = await bcrypt.compare(password, hashedPassword)
     console.log(isMatch)

     if(!isMatch){
        return res.status(401).json({msg:"Incorrect Credentials "})
     }

    //jwt 
    generateTokenAndSetCookie(res, userExits._id)
    res.status(201).json({
        success:true,
        msg:"user found successfully",
        user:{
            //@ts-ignore
            ...userExits._doc,
            password:undefined,

        }
    })
    } catch (error) {
        //@ts-ignore
        res.status(500).json({msg:`Something went wrong ${error.msg}`})
        
    }

}


// @ts-ignore 
export const logout = (req ,res) => { 
    const {logout} = req.body 
    if(!logout){
        return res.json({msg:"you are not logout "})
    }

    res.clearCookie("token")

    res.json({msg:"you are logged out"})


    



}

// @ts-ignore 
export const generateHash = async (req , res) => { 
      const {email} = req.body
      const user = await UserModel.findOne({email})

        if(!user){ 
            return res.json({msg:"you are not signup "})
        }

        const resetToken  = crypto.randomBytes(32).toString("hex")

        const timestamp = Date.now() + 60*60*1000;
        const date = new Date(timestamp); 
        console.log(date.getTime())

        user.resetPasswordToken = resetToken 
        user.resetPasswordExpiresAt = date 
        await user.save()
        res.json({msg:"your hash is created please provide it ", hash:resetToken})


}


// @ts-ignore
export const resetPassword = async (req , res) => { 
  
    const hash = req.params['hash']
    console.log(hash)
    if(!hash){
        return res.json({msg:"Please provide hash"})
    }
    

    const {password} = req.body
    const user = await  UserModel.findOne({resetPasswordToken : hash})

    if(!user){
        return res.json({msg:"invalid token"})
    }
    
    const currentTime = new Date(Date.now())
    console.log(currentTime.getTime())
    console.log(user.resetPasswordExpiresAt?.getTime())
    //@ts-ignore
    if(currentTime > user.resetPasswordExpiresAt){
        return res.json({msg:'Times out for reseting password'})
    }

    const hashedPasssword = await bcrypt.hash(password , 2); 

    user.password = hashedPasssword 
    user.resetPasswordExpiresAt = null 
    user.resetPasswordToken = null 
    await user.save()
    // @ts-ignore
    res.json({msg:"Password Reset Sucessfully", user:{...user._doc}})
}

  


// @ts-ignore
export const checkAuth = async (req , res) => { 
  // here we will use cookie parser library 
    console.log(req.cookies)
  console.log(req.cookies.token) 

  const myCookie = req.cookies.token;
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    return res.status(500).json({ msg: "JWT secret is not defined" });
  }
  const data = jwt.verify(myCookie, jwtSecret);
  //@ts-ignore
  const userId = data.userId
  console.log(userId)

  const user = await UserModel.findOne({_id:userId})

  if(!user){
    return res.json({msg:"user not found"})

  }
  //@ts-ignore

  res.json({msg:"Authentication succesfully" , user:{...user._doc}})


}
 
