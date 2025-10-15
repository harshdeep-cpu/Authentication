const { schema } = require("../models/userModel")

const yup = from('yup')

exports.userSchema = yup.object({
    usename: yup.string().trim().min(3,"Username must be atleast of 3 Character").required(),
    email: yup.string().email("The email is not valid").required(),
    password: yup.string().min(8,"The password atleast 8 Character long").required()
})

exports.validateUser= async(req,res,next)=>{
    try{
        await schema.validate(req.body)
        next();
    }catch(error){
        return res.status(500).json({
            errors: error.errors
        })
    }
}