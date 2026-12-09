const mongoose = require('mongoose');
const Schema = require('Schema'); 

const reviewSchema = new Schema({
    name: String,
    rating: {
        type: Number,
        min: 1,
        max: 5,
    },
    createdAt: {
        type: Date,
        default: Date.now()
    }
});

module.exports = mongoose.model("Reviews", reviewSchema); 


