require('dotenv').config()
console.log("JWT_SECRET loaded:", !!process.env.JWT_SECRET);
console.log("EMAIL_USER:", process.env.EMAIL_USER);   
console.log("EMAIL_PASS:", process.env.EMAIL_PASS);   
const express=require('express')
const mongoose=require('mongoose')
const Message = require('./models/message.model')

const app=express();
const session=require('express-session')
app.use(session({
secret:"ladyluxsecret",
resave:false,
saveUninitialized:true
}))
app.set("view engine","ejs")
app.set('views','./views')
app.use(express.static('public'))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
const userRoutes=require('./routes/user.routes.js')
const productRoutes=require('./routes/product.routes')
mongoose.connect("mongodb://127.0.0.1:27017/ladylux")
.then(()=> console.log("mongodb connected"))
.catch(err=>console.log(err))
app.use('/api',userRoutes)
app.use('/api',productRoutes)

//cart routes
const cartRoutes = require('./routes/cart.routes')
app.use('/api/cart', cartRoutes)
app.get('/',(req,res)=>{
res.redirect('/api')
})
const orderRouter = require('./routes/order.routes')
app.use('/api/orders', orderRouter)
const adminRouter = require('./routes/admin.routes')


app.use('/api/admin', adminRouter)
app.get('/api/contact', (req, res) => {
  res.render('contact', {
      user: req.session.user,
      success: null 
  })
})
// Submit message
app.post('/api/contact', async(req, res) => {
  try {
      console.log("Form data received:", req.body) // ✅ add this
      const { name, email, subject, message } = req.body
      console.log("Name:", name, "Email:", email) // ✅ add this
      
      const newMessage = new Message({ name, email, subject, message })
      await newMessage.save()
      console.log("Message saved successfully!") // ✅ add this
      
      res.render('contact', {
          user: req.session.user,
          success: 'Message sent successfully!'
      })
  } catch(err) {
      console.log(err)
      res.status(500).send('Server error')
  }
})
app.listen(4000, '0.0.0.0', () => {
  console.log("Server running on port 4000");
});