const express=require("express")
const router=express.Router()
const Cart=require('../models/cart.model')
const Product=require('../models/product.model')
const auth = require('../middleware/auth') 
router.get('/', auth, async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.session.user._id })
            .populate('items.product', 'name image price')

        res.render('cart', { 
            cart: cart || { items: [] },  // ✅ pass cart to EJS
            user: req.session.user        // ✅ pass user too
        })
    } catch (err) {
        res.status(500).send("Server error")
    }
})
router.post('/add-to-cart',async(req,res)=>{
try{
 // Check login first
        if (!req.session.user) {
            return res.status(401).json({ message: "Please login first" });
        }

const userId=req.session.user._id
const productId=req.body.productId
const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
let cart=await Cart.findOne({user:userId})
if(!cart){
cart=new Cart({
user:userId,
items:[{product:productId,quantity:1,price:product.price}]
})
} else{
const itemIdx=cart.items.findIndex(
item=>item.product.toString()==productId)
if(itemIdx>-1){
cart.items[itemIdx].quantity +=1
}
else{
cart.items.push({
product:productId,
quantity:1,
price:product.price
})
}
}
await cart.save()
 res.json({ success: true, message: "Item added to cart" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
})
// ✅ DELETE — remove item
router.delete('/remove/:productId', auth, async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.session.user._id })
        cart.items = cart.items.filter(
            item => item.product.toString() !== req.params.productId
        )
        await cart.save()
        res.json({ success: true })
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
})

// ✅ PUT — update quantity
router.put('/update/:productId', auth, async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.session.user._id })
        const item = cart.items.find(
            item => item.product.toString() === req.params.productId
        )
        if (item) item.quantity = parseInt(req.body.quantity)
        await cart.save()
        res.json({ success: true })
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
})

// ✅ POST — apply coupon
router.post('/apply-coupon', auth, async (req, res) => {
    try {
        const { code } = req.body
        const coupons = { 'LADY10': 10, 'LADY20': 20 }
        if (!coupons[code]) {
            return res.status(400).json({ message: "Invalid coupon" })
        }
        const cart = await Cart.findOne({ user: req.session.user._id })
        cart.couponCode = code
        cart.discount = coupons[code]
        await cart.save()
        res.json({ success: true, discount: coupons[code] })
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
})
module.exports=router