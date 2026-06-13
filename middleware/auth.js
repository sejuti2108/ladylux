// middleware/auth.js
module.exports = (req, res, next) => {
    if (!req.session || !req.session.user) {
        return res.status(401).json({ message: "Please login first" })
    }
    next()
}