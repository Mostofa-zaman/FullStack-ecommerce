const mongoose = require("mongoose");
const { Schema } = mongoose;

const orderSchema = new Schema({
    tran_id: {
        type: String,
        required: true,
        unique: true
    },
    owner: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    amount: {
        type: Number,
        required: true,
        min: 0
    },
    coupon: {
        type: String,
        default: null
    },
    products: [{
        productId: {
            type: Schema.Types.ObjectId,
            ref: "Product",
            required: true
        },
        quantity: {
            type: Number,
            required: true,
            min: 1
        }
    }],
    status: {
        type: String,
        enum: ["PENDING", "PAID", "FAILED"],
        default: "PENDING"
    }
}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);
