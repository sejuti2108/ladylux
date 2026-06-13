const express=require('express')
const router = express.Router()
const Order = require('../models/order.model')
const Product = require('../models/product.model')
const User = require('../models/user.model')

const Message = require('../models/message.model')
const multer = require('multer')
const path = require('path')
// ✅ Admin middleware
function isAdmin(req, res, next) {
    if (!req.session.user) {
        return res.redirect('/api/login')
    }
    if (!req.session.user.isAdmin) {
        return res.status(403).send('Access denied!')
    }
    next()
}
// ✅ Multer setup for image upload
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/img/uploads/')
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname))
    }
})
const upload = multer({ storage })

// ===== MESSAGES =====
router.get('/messages', isAdmin, async(req, res) => {
    try {
        const messages = await Message.find()
            .sort({ createdAt: -1 })
        
        // count unread
        const unreadCount = await Message.countDocuments({ isRead: false })

        res.render('admin/messages', {
            messages,
            unreadCount,
            user: req.session.user
        })
    } catch(err) {
        console.log(err)
        res.status(500).send('Server error')
    }
})

// Mark as read
router.post('/messages/:id/read', isAdmin, async(req, res) => {
    try {
        await Message.findByIdAndUpdate(req.params.id, { isRead: true })
        res.redirect('/api/admin/messages')
    } catch(err) {
        console.log(err)
        res.status(500).send('Server error')
    }
})

// Delete message
router.post('/messages/:id/delete', isAdmin, async(req, res) => {
    try {
        await Message.findByIdAndDelete(req.params.id)
        res.redirect('/api/admin/messages')
    } catch(err) {
        console.log(err)
        res.status(500).send('Server error')
    }
})
// ===== DASHBOARD =====
router.get('/dashboard', isAdmin, async(req, res) => {
    try {
        const totalOrders = await Order.countDocuments()
        const totalUsers = await User.countDocuments()
        const totalProducts = await Product.countDocuments()
        const pendingOrders = await Order.countDocuments({ status: 'pending' })
        const unreadMessages = await Message.countDocuments({ isRead: false }) 
        res.render('admin/dashboard', {
            totalOrders,
            totalUsers,
            totalProducts,
            pendingOrders,
            unreadMessages,
            user: req.session.user
        })
    } catch(err) {
        console.log(err)
        res.status(500).send('Server error')
    }
})
// ===== ORDERS =====
router.get('/orders', isAdmin, async(req, res) => {
    try {
        const orders = await Order.find()
            .populate('user', 'name email')
            .sort({ createdAt: -1 })
        res.render('admin/orders', {
            orders,
            user: req.session.user
        })
    } catch(err) {
        console.log(err)
        res.status(500).send('Server error')
    }
})
// ✅ Update order status
router.post('/orders/:id/status', isAdmin, async(req, res) => {
    try {
        await Order.findByIdAndUpdate(req.params.id, {
            status: req.body.status
        })
        res.redirect('/api/admin/orders')
    } catch(err) {
        console.log(err)
        res.status(500).send('Server error')
    }
})
// ===== PRODUCTS =====
router.get('/products', isAdmin, async(req, res) => {
    try {
        const products = await Product.find()
        res.render('admin/products', {
            products,
            user: req.session.user
        })
    } catch(err) {
        console.log(err)
        res.status(500).send('Server error')
    }
})
// Add product page
router.get('/products/add', isAdmin, (req, res) => {
    res.render('admin/add_product', { user: req.session.user })
})

// ✅ Add product
router.post('/products/add', isAdmin, upload.single('image'), async(req, res) => {
    try {
        const newProduct = new Product({
            ...req.body,
            image: '/img/uploads/' + req.file.filename
        })
        await newProduct.save()
        res.redirect('/api/admin/products')
    } catch(err) {
        console.log(err)
        res.status(500).send('Server error')
    }
})

// ✅ Delete product
router.post('/products/delete/:id', isAdmin, async(req, res) => {
    try {
        await Product.findByIdAndDelete(req.params.id)
        res.redirect('/api/admin/products')
    } catch(err) {
        console.log(err)
        res.status(500).send('Server error')
    }
})
// ===== USERS =====
router.get('/users', isAdmin, async(req, res) => {
    try {
        const users = await User.find()
        res.render('admin/users', {
            users,
            user: req.session.user
        })
    } catch(err) {
        console.log(err)
        res.status(500).send('Server error')
    }
})

module.exports = router