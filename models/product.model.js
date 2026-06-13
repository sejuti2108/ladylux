const mongoose = require('mongoose')

const reviewSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    name: String,
    rating: { type: Number, min: 1, max: 5 },
    comment: String,
    createdAt: { type: Date, default: Date.now }
})

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    brand: String,
    price: { type: Number, required: true },
    image: String,
    description: String,  // ✅ add description
    rating: { type: Number, default: 0 },
    reviews: { type: Number, default: 0 },

    category: {
        type: String,
        enum: ["Borka", "Abaya", "Hijab"],
        default: null
    },
    userReviews: [reviewSchema]  // ✅ add reviews array
}, { timestamps: true })


module.exports = mongoose.model('Product', productSchema)