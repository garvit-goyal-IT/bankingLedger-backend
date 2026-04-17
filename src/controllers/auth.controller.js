const userModel= require('../models/user.model')
const jwt= require('jsonwebtoken')
const emailServices= require('../services/email.service')

/**
 * - user register controller
 * - POST /api/auth/register
 */
async function userRegisterController(req,res){
    const {email,name,password}= req.body
    const isExists= await userModel.findOne({
        email: email
    })
    if(isExists){
        return res.status(422).json({
            message: "user with this email already exist",
            status: "failed"
        })
    }

    const user = await userModel.create({
        email,name,password
    })

    const token= jwt.sign({userId: user._id},process.env.JWT_SECRET,{ expiresIn: "3d"})
    res.cookie("token",token)

    res.status(201).json({
        user:{
            _id: user._id,
            email: user.email,
            name: user.name
        },
        token
    })
    await emailServices.sendRegisterationEmail(user.email,user.name)
}

/**
 * - user login controller
 * - POST /api/auth/login
 */

async function userLoginController(req,res){
    const {email,password}=req.body
    const user = await userModel.findOne({email})
    if(!user) {
        return res.status(401).json({
            message: "enter valid Email or Password"
        })
    }

    const isValidPass= user.comparePassword(password)

    if(!isValidPass){
        return res.status(401).json({
            message: "enter valid Email or Password"
        })
    }

    const token= jwt.sign({userId: user._id}, process.env.JWT_SECRET,{expiresIn: "3d"})
    res.cookie("token",token)

    res.status(200).json({
        _id: user._id,
        email: user.email,
        name: user.name
    })
}

module.exports={
    userRegisterController,
    userLoginController
}