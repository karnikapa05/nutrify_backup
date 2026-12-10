const mongoose=require('mongoose');

let foodSchema=mongoose.Schema({
    name: {
        type: String,
        required: [true, "Please enter food name"]
    },
    category: {
        type: String,
        required: [true, "Please enter food category"]
    },
    image: {
        type: String,
        required: [true, "Please enter food image"]
    },
    servingSize: {
        type: Number,
        required: true
    },
    servingUnit: {
        type: String,
        required: true
    },
    calories: {
        type: Number,
        required: true
    },
    protein: {
        type: Number,
        required: true
    },
    carbs: {
        type: Number,
        required: true
    },
    fats: {
        type: Number,
        required: true
    },
    fiber: {
        type: Number,
        required: true
    },
    sugar: {
        type: Number,
        required: true
    },
    saturatedFat: {
        type: Number,
        required: true
    },
    cholesterol: {
        type: Number,
        required: true
    },
    sodium: {
        type: Number,
        required: true
    },
    potassium: {
        type: Number,
        required: true
    },
    vitaminC: {
        type: Number,
        required: true
    },
    calcium: {
        type: Number,
        required: true
    },
    iron: {
        type: Number,
        required: true
    },
    foodType: {
        type: String,
        enum: ["Vegetarian", "Non-Vegetarian"],
        required: true
    }
})
let foodModel=mongoose.model("foods",foodSchema)
module.exports=foodModel
