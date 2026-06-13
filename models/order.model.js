const mongoose=require('mongoose')
const orderSchema=new mongoose.Schema({
user:{ type:mongoose.Schema.Types.ObjectId, ref:'User'},
items:[
{ 
product:{ type:mongoose.Schema.Types.ObjectId, ref:'Product'},
name:String,
image:String,
quantity:Number,
price:Number
}],
totalPrice:Number,
status:{
type:String,
enum:["pending","processing","shipped","delivered"],
default:"pending"
},
shippingAddress:{
name:String,
phone:String,
address:String,
city:String
},
createdAt: { type: Date, default: Date.now }
})
module.exports=mongoose.model('Order',orderSchema)