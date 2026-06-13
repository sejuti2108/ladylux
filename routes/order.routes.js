const express = require('express')
const router = express.Router()
const Order = require('../models/order.model')
const Cart = require('../models/cart.model')
const Product = require('../models/product.model')

function isLoggedIn(req, res, next) {
    if (!req.session.user) {
        return res.redirect('/api/login')
    }
    next()
}

// GET - checkout page
router.get('/checkout', isLoggedIn, async(req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.session.user._id })
            .populate('items.product')

        if (!cart || cart.items.length == 0) {
            return res.redirect('/api/cart')
        }

        const totalPrice = cart.items.reduce((total, item) => {
            return total + (item.product.price * item.quantity)
        }, 0)

        res.render('checkout', {
            cartItems: cart.items,
            selectedIds: cart.items.map(item => item.product._id.toString()),
            totalPrice,
            user: req.session.user
        })
    } catch(err) {
        console.log(err)
        res.status(500).send('Server error')
    }
})

// POST - buy now (save to session)
router.post('/buy-now', isLoggedIn, async(req, res) => {
    console.log('✅ buy-now route hit')
    console.log(req.body)
    try {
        const { productId, quantity } = req.body
        const product = await Product.findById(productId)
        if (!product) return res.status(404).json({ message: 'Product not found' })

        req.session.buyNow = {
            product,
            quantity
        }

        res.json({ success: true })
    } catch(err) {
        console.log(err)
        res.status(500).json({ message: 'Server error' })
    }
})

// GET - buy now checkout page
router.get('/buy-now-checkout', isLoggedIn, (req, res) => {
    const buyNow = req.session.buyNow
    if (!buyNow) return res.redirect('/api/shop')

    const totalPrice = buyNow.product.price * buyNow.quantity

    res.render('checkout', {
        cartItems: [{ product: buyNow.product, quantity: buyNow.quantity }],
        selectedIds: [buyNow.product._id.toString()],
        totalPrice,
        user: req.session.user
    })
})

// POST - checkout selected items from cart
router.post('/checkout-selected', isLoggedIn, async(req, res) => {
    try {
        let selectedItems = req.body.selectedItems

        if (!selectedItems) {
            return res.redirect('/api/cart')
        }

        if (!Array.isArray(selectedItems)) {
            selectedItems = [selectedItems]
        }

        const cart = await Cart.findOne({ user: req.session.user._id })
            .populate('items.product')

        const selectedCartItems = cart.items.filter(item =>
            selectedItems.includes(item.product._id.toString())
        )

        const totalPrice = selectedCartItems.reduce((total, item) => {
            return total + (item.product.price * item.quantity)
        }, 0)

        res.render('checkout', {
            cartItems: selectedCartItems,
            selectedIds: selectedItems,
            totalPrice,
            user: req.session.user
        })
    } catch(err) {
        console.log(err)
        res.status(500).send('Server error')
    }
})

// POST - place order
router.post('/place-order', isLoggedIn, async(req, res) => {
    try {
        const { name, phone, address, city } = req.body
        const cart = await Cart.findOne({ user: req.session.user._id })
            .populate('items.product')

        if (!cart || cart.items.length === 0) {
            return res.redirect('/api/cart')
        }

        const totalPrice = cart.items.reduce((total, item) => {
            return total + (item.product.price * item.quantity)
        }, 0)

        const newOrder = new Order({
            user: req.session.user._id,
            items: cart.items.map(item => ({
                product: item.product._id,
                name: item.product.name,
                image: item.product.image,
                quantity: item.quantity,
                price: item.product.price
            })),
            totalPrice,
            shippingAddress: { name, phone, address, city }
        })

        await newOrder.save()

        cart.items = []
        await cart.save()

        res.redirect('/api/orders/my-orders')
    } catch(err) {
        console.log(err)
        res.status(500).send('Server error')
    }
})

// GET - my orders
router.get('/my-orders', isLoggedIn, async(req, res) => {
    try {
        console.log("Logged in user ID:", req.session.user._id)
        
        const allOrders = await Order.find()
        console.log("All orders user fields:", allOrders.map(o => o.user))

        const orders = await Order.find({ user: req.session.user._id })
            .sort({ createdAt: -1 })

        console.log("Filtered orders count:", orders.length)

        res.render('my_orders', { orders, user: req.session.user })
    } catch(err) {
        console.log(err)
        res.status(500).send('Server error')
    }
})

module.exports = router