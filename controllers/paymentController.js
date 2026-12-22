
const axios = require('axios');
const Cart = require('../models/cartSchema');
const Coupon = require('../models/couponSchema');
const Order = require('../models/orderSchema');
const Product = require('../models/productSchema');
const User = require('../models/userSchema');
const getPaymentPayload = require('../utils/paymentPayload')


const paymentCreateController = async (req, res) => {
    try {
        const { coupon = null, discountType = null } = req.body;
        const user = req.user;

        if (!user?._id) {
            return res.status(401).json({
                success: false,
                message: 'You are not logged in'
            });
        }

        const existingCarts = await Cart.find({owner: user._id}).populate('productId').lean();

        if (!existingCarts.length) {
            return res.status(404).json({
                success: false,
                message: 'Cart not found'
            });
        }

        let total = 0;

        for (const cart of existingCarts) {
            if (!cart.productId) {
                return res.status(400).json({
                    success: false,
                    message: 'Cart contains an unavailable product'
                });
            }

            const product = cart.productId;
            let itemPrice = Number(product.price) || 0;
            const discountPrice = Number(product.discountPrice);
            const productDiscountType =
                product.discountType || discountType;

            if (discountPrice > 0) {
                if (productDiscountType === 'percent') {
                    itemPrice =
                        itemPrice -
                        (itemPrice * discountPrice) / 100;
                } else if (productDiscountType === 'fixed') {
                    itemPrice = itemPrice - discountPrice;
                }
            }

            itemPrice = Math.max(0, itemPrice);
            total += itemPrice * cart.quantity;
        }

        let couponDiscount = 0;

        if (coupon) {
            const existingCoupon = await Coupon.findOne({
                code: coupon.trim().toUpperCase()
            });

            if (!existingCoupon) {
                return res.status(404).json({
                    success: false,
                    message: 'Invalid coupon code'
                });
            }

            if (
                existingCoupon.expireAt &&
                existingCoupon.expireAt < new Date()
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Coupon has expired'
                });
            }

            if (
                existingCoupon.redeemedBy.some((userId) =>
                    userId.equals(user._id)
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Coupon already used'
                });
            }

            if (total < existingCoupon.minPurchase) {
                return res.status(400).json({
                    success: false,
                    message: `Minimum purchase amount is ${existingCoupon.minPurchase}`
                });
            }

            if (existingCoupon.discountType === 'percent') {
                couponDiscount =
                    (total * existingCoupon.discountValue) / 100;
            } else if (existingCoupon.discountType === 'fixed') {
                couponDiscount = existingCoupon.discountValue;
            }
        }

        total = Math.max(0, total - couponDiscount);

        const tran_id = `ECOM-${Date.now()}`;

        const dbUser = await User.findById(user._id).lean();
        const customer = req.body.customer || {};

        if (!dbUser) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const paymentData = getPaymentPayload(
            tran_id,
            total,
            dbUser,
            customer,
            user
        );

        const response = await axios.post(
            'https://sandbox.aamarpay.com/jsonpost.php',
            paymentData,
            {
                headers: {
                    'Content-Type': 'application/json'
                }
            }
        );

        if (!response.data?.payment_url) {
            return res.status(400).json({
                success: false,
                message: 'Payment session was not created'
            });
        }

        const order = new Order({
            tran_id,
            owner: user._id,
            amount: total,
            coupon: coupon ? coupon.trim().toUpperCase() : null,
            products: existingCarts.map((cart) => ({
                productId: cart.productId._id,
                quantity: cart.quantity
            }))
        });

        await order.save();

        return res.status(200).json({
            success: true,
            data: response.data,
            payment_url: response.data.payment_url
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.response?.data || error.message
        });
    }
};

const paymentVerificationController = async (req, res) => {
    try {
        const { tran_id } = req.params;

        const existingOrder = await Order.findOne({
            tran_id,
            owner: req.user._id
        });

        if (!existingOrder) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        if (existingOrder.status === 'PAID') {
            return res.status(200).json({
                success: true,
                message: 'Payment already verified'
            });
        }

        const response = await axios.get(
            `https://sandbox.aamarpay.com/api/v1/trxcheck/request.php?request_id=${encodeURIComponent(tran_id)}&store_id=${encodeURIComponent(process.env.AAMARPAY_STORE_ID)}&signature_key=${encodeURIComponent(process.env.AAMARPAY_SIGNATURE_KEY)}&type=json`,
            {
                headers: {
                    'Content-Type': 'application/json'
                }
            }
        );

        const paymentStatus = response.data.pay_status;

        if (paymentStatus === 'Successful') {
            const transactionId =
                response.data.tran_id ||
                response.data.mer_txnid ||
                response.data.trx_id;
            const paymentAmount = Number(
                response.data.amount ||
                response.data.pay_amount ||
                response.data.total_amount
            );
            const paymentCurrency =
                response.data.currency ||
                response.data.cur;

            if (!transactionId || transactionId !== tran_id) {
                return res.status(400).json({
                    success: false,
                    message: 'Transaction ID does not match'
                });
            }

            if (
                !Number.isFinite(paymentAmount) ||
                paymentAmount !== Number(existingOrder.amount)
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Payment amount does not match'
                });
            }

            if (paymentCurrency !== 'BDT') {
                return res.status(400).json({
                    success: false,
                    message: 'Payment currency does not match'
                });
            }

            await Order.findOneAndUpdate(
                {
                    tran_id,
                    owner: req.user._id
                },
                {
                    status: 'PAID'
                }
            );

            await Cart.deleteMany({
                owner: existingOrder.owner,
                productId: {
                    $in: existingOrder.products.map(
                        (item) => item.productId
                    )
                }
            });

            if (existingOrder.coupon) {
                await Coupon.findOneAndUpdate(
                    { code: existingOrder.coupon },
                    {
                        $addToSet: {
                            redeemedBy: existingOrder.owner
                        }
                    }
                );
            }

        } else if (paymentStatus === 'Failed') {
            await Order.findOneAndUpdate(
                {
                    tran_id,
                    owner: req.user._id
                },
                {
                    status: 'FAILED'
                }
            );

        } else if (paymentStatus === 'Not-Available') {
            return res.status(404).json({
                success: false,
                message: 'Payment status is not available'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Payment verified successfully',
            data: paymentStatus
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const reOrderController = async (req, res) => {
    try {
        const { orderId } = req.params;

        const existingOrder = await Order.findOne({
            _id: orderId,
            owner: req.user._id
        });

        if (!existingOrder) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        if (existingOrder.status !== 'PAID') {
            return res.status(400).json({
                success: false,
                message: 'Reorder is allowed only for PAID orders'
            });
        }

        const itemsToRestore = [];

        for (const item of existingOrder.products) {
            const product = await Product.findById(item.productId);

            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: 'A product from this order no longer exists'
                });
            }

            const existingCart = await Cart.findOne({
                owner: req.user._id,
                productId: item.productId
            });

            const quantity =
                (existingCart ? existingCart.quantity : 0) + item.quantity;

            const stock = Number(product.stock) || 0;

            if (quantity > stock) {
                return res.status(400).json({
                    success: false,
                    message: 'Stock out'
                });
            }

            itemsToRestore.push({
                item,
                existingCart,
                quantity
            });
        }

        for (const { item, existingCart, quantity } of itemsToRestore) {
            if (existingCart) {
                existingCart.quantity = quantity;
                await existingCart.save();

            } else {
                await Cart.create({
                    owner: req.user._id,
                    productId: item.productId,
                    quantity: item.quantity
                });
            }
        }

        return res.status(200).json({
            success: true,
            message: 'Reorder added to cart successfully',
            data: existingOrder.products
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const getAllOrdersController = async (req, res) => {
    try {
        let { id } = req.params;

        let data = await Order.find({ owner: id });

        if (!data.length) {
            return res.status(404).json({
                success: false,
                message: "No orders found"
            });
        }

        return res.status(200).json({
            success: true,
            data: data
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    paymentCreateController,
    paymentVerificationController,
    reOrderController,
    getAllOrdersController
};
