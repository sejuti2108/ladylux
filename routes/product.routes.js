const express=require('express')
const router=express.Router()
const Product=require('../models/product.model')
router.get('/add-product', (req, res) => {
  res.render('add_product');  // renders the form page
})
router.post('/add-product',async(req,res)=>{
try{
const newProduct=new Product(req.body)
await newProduct.save()
// fetch products by section

const spotlight = await Product.find({ section: "spotlight" })
const arrivals = await Product.find({ section: "arrival" })

res.render("main_shop", {
spotlight,
arrivals,
user: req.session.user
})
}
catch(err){
console.log(err)
res.status(500).send("server error")
}
})
router.get('/shop',async (req,res)=>{
    try {
       
        const products = await Product.aggregate([
            { $sample: { size: 1000 } } // ✅ fetches products in random order
        ])
        res.render("shop", {
            products,
            user: req.session.user
        })
    } catch (err) {
        console.log(err)
        res.status(500).send('Server error')
    }
})

router.get('/', async (req, res) => {
    try {
      const spotlight = await Product.aggregate([
        { $sort: { rating: -1 } },
        { $sample: { size: 10000 } }
      ])
      const oneMonthAgo = new Date()
oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1)
      const arrivals = await Product.aggregate([
        { $match: { createdAt: { $gte: oneMonthAgo } } },
        { $sort: { createdAt: -1 } },
        { $sample: { size: 10000 } }
      ])
      res.render("main_shop", {
        spotlight,
        arrivals,
        user: req.session.user
      })
    } catch (err) {
      console.log(err);
      res.status(500).send('Server error');
    }
  });
// ✅ Borka category page
router.get('/borka', async (req, res) => {
    try {
      const products = await Product.aggregate([
        { $match: { category: 'Borka' } },
        { $sample: { size: 10000 } }
      ])
      res.render('category', { products, category: 'Borka', user: req.session.user })
    } catch (err) {
      console.log(err)
      res.status(500).send('Server error')
    }
  })
  
  // ✅ Abaya category page
  router.get('/abaya', async (req, res) => {
    try {
      const products = await Product.aggregate([
        { $match: { category: 'Abaya' } },
        { $sample: { size: 10000 } }
      ])
      res.render('category', { products, category: 'Abaya', user: req.session.user })
    } catch (err) {
      console.log(err)
      res.status(500).send('Server error')
    }
  })
  
  // ✅ Hijab category page
  router.get('/hijab', async (req, res) => {
    try {
      const products = await Product.aggregate([
        { $match: { category: 'Hijab' } },
        { $sample: { size: 10000 } }
      ])
      res.render('category', { products, category: 'Hijab', user: req.session.user })
    } catch (err) {
      console.log(err)
      res.status(500).send('Server error')
    }
  })
// Single product page
router.get('/product/:id', async(req, res) => {
    try {
        const product = await Product.findById(req.params.id)
            .populate('userReviews.user', 'name')

        if (!product) return res.status(404).send('Product not found')

        const relatedProducts = await Product.aggregate([
            { $match: {
                section: product.section,
                _id: { $ne: product._id }
            }},
            { $sample: { size: 4 } }
        ])

        res.render('single_product', {
            product,
            relatedProducts,
            user: req.session.user
        })
    } catch(err) {
        console.log(err)
        res.status(500).send('Server error')
    }
})

// ✅ Submit review
router.post('/product/:id/review', async(req, res) => {
    try {
        if (!req.session.user) {
            return res.status(401).json({ message: 'Please login first' })
        }

        const { rating, comment } = req.body
        const product = await Product.findById(req.params.id)

      

        // add review
        product.userReviews.push({
            user: req.session.user._id,
            name: req.session.user.name,
            rating: Number(rating),
            comment
        })

        // update average rating
        product.reviews = product.userReviews.length
        product.rating = product.userReviews.reduce((acc, r) => 
            acc + r.rating, 0) / product.userReviews.length

        await product.save()
       res.json({ success: true, message: 'Review added!' })

    } catch(err) {
        console.log(err)
        res.status(500).json({ message: 'Server error' })
    }
})

module.exports = router;