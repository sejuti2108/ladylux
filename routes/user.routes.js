const express=require('express')
const router=express.Router()
const bcrypt=require('bcryptjs')
const jwt=require('jsonwebtoken')
const {body,validationResult}=require('express-validator')
const User=require('../models/user.model.js')

const nodemailer=require('nodemailer')
const transporter=nodemailer.createTransport({
service:"gmail",
auth:{
user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
}
})

router.get('/register',(req,res)=>{
res.render('register')
})
router.post('/register',
body('name').notEmpty().withMessage('Name is required'),
body('email').isEmail().withMessage('Enter a valid email'),
body('password').isLength({min:5}).withMessage('Password must be at least 5 characters long'),
async(req,res)=>{
console.log("BODY:", req.body)
const{name,email,password}=req.body;
try{
let existingUser=await User.findOne({email})
if(existingUser){
return res.status(201).json({message:"user already exists"})
}
const hashPassword=await bcrypt.hash(password,10)
const newUser=new User({
name,
email,
password: hashPassword
})
await newUser.save()
console.log("user saved successfully")
//create verification token
const token=jwt.sign(
{ id:newUser._id},
process.env.JWT_SECRET,
{expiresIn:"1d"}
)
//create verification link
const verifyLink=`http://localhost:4000/api/verify/${token}`

try{
await transporter.sendMail({
from:process.env.EMAIL_USER,
to:email,
subject:"Email Verification",
html:`
<h3>Click the link below to verify your account:</h3>
    <a href="${verifyLink}">Verify Email</a>
    `
})
  console.log("Email sent successfully to:", email); 
} catch(err) {
    console.log("Email sending error:", err.message); 
}
res.redirect('/api/')

} catch(err){
console.log("full error:",err)
res.status(500).json(err)
}
})


router.get('/verify/:token', async (req, res) => {

    const { token } = req.params;

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        await User.findByIdAndUpdate(decoded.id, {
            isVerified: true
        });

        res.send("Email verified successfully! You can now login.");

    } catch (err) {
        res.status(400).send("Invalid or expired token");
    }
});
router.get('/login', (req, res) => {
    res.render('login_form');  
});
router.post('/login',async(req,res)=>{
console.log(req.body)
const{email,password}=req.body
try{
const user=await User.findOne({email})
if(!user){
return res.status(400).json({message:"user not found"})
}
if(!user.isVerified){
return res.status(400).json({message:"please verify your email"})
}
const isMatch=await bcrypt.compare(password,user.password)
if(!isMatch){
return res.status(400).json({message:"incorrect password"})
} 
req.session.user = {
            _id: user._id,
            name: user.name,
            email: user.email,
            isAdmin: user.isAdmin  
        }

        if (user.isAdmin) {
            return res.redirect('/api/admin/dashboard')  
        } else {
            return res.redirect('/api/') 
        }

} catch(err){
console.log(err)
res.status(500).json({message:"server error"})
}
})
router.get('/logout',(req,res)=>{
req.session.destroy()
res.redirect('/api/')
})
router.get('/about', (req, res) => {
    res.render('about', {
        user: req.session.user
    })
})
router.get('/blog', (req, res) => {
    res.render('blog', { user: req.session.user })
})
router.get('/blog1', (req, res) => {
    res.render('blog1', { user: req.session.user })
})
router.get('/blog2', (req, res) => {
    res.render('blog2', { user: req.session.user })
})
router.get('/blog3', (req, res) => {
    res.render('blog3', { user: req.session.user })
})
router.get('/blog4', (req, res) => {
    res.render('blog4', { user: req.session.user })
})
router.get('/blog5', (req, res) => {
    res.render('blog5', { user: req.session.user })
})
router.get('/help', (req, res) => {
    res.render('help', { user: req.session.user })
})
router.get('/privacypolicy', (req, res) => {
    res.render('privacypolicy', { user: req.session.user })
})
router.get('/delivery', (req, res) => {
    res.render('delivery', { user: req.session.user })
})
router.get('/terms', (req, res) => {
    res.render('terms', { user: req.session.user })
})
module.exports=router