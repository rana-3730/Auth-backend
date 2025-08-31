import mongoose from "mongoose"


export const connectDB = async ( ) => { 
   
   if (!process.env.MONGO_URL) {
      throw new Error("MONGO_URL environment variable is not defined");
   }
   const connection = await mongoose.connect(process.env.MONGO_URL)
   console.log(`mongodb connected : ${connection.connection.host}`)
   
}