const mongoose = require('mongoose')

const reviewSchema = new Schema({
    user:{
        type:mongoose.Schema.types.objectID,
        ref:'User',
        required:true
    },
    rating:{
        type:Number,
        min:1,
        max:5
    },
    comment:{
        type:String,
        trim:true
    },
    product:{
        type:mongoose.Schema.types.objectID,
        ref:'Product',
        required:true
    }

},{timestamps:true})

module.exports = mongoose.model('review', reviewSchema)