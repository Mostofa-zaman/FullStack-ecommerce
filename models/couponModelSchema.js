const mongoose = require("mongoose");
const { Schema } = mongoose;

const couponSchema = new Schema({
    code: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        uppercase: true
    },
    discountType: {
        type: String,
        enum: ["percent", "fixed"],
        required: true
    },
    minPurchase: {
        type: Number,
        default: 0,
        min: 0
    },
    discountValue: {
        type: Number,
        required: true,
        min: 0
    },
    expireAt: {
        type: Date
    },
    redeemedBy: [{
        type: Schema.Types.ObjectId,
        ref: "User"
    }],
    owner: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
}, { timestamps: true });

module.exports = mongoose.model("Coupon", couponSchema);
