const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async()=>{
    try{
        await mongoose.connect(`${process.env.MONGO_URI}/authentication`);
    }catch(err){
        console.log('Unable to connect to database',err);
    }
}

module.exports = connectDB;