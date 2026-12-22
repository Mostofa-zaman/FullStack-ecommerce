const express = require("express");
const { userController } = require("../controllers/userController");
const {
  paymentCreateController,
  paymentVerificationController,
  reOrderController,
  getAllOrdersController,
} = require("../controllers/paymentController");
const {
  createCart,
  increDecre,
  getCart,
} = require("../controllers/cartController");
const { ratingController } = require("../controllers/productController");

const _ = express.Router();

/**
 * @swagger
 * /api/v1/user/alluser:
 *   get:
 *     summary: Get all users
 *     description: Retrieve all registered users from the database.
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All users fetched successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
_.get("/alluser", userController);

/**
 * @swagger
 * /api/v1/user/create/cart:
 *   post:
 *     summary: Create a new cart
 *     description: Add products to the user's shopping cart.
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               product:
 *                 type: string
 *                 example: 65f123456789abcdef123456
 *               quantity:
 *                 type: number
 *                 example: 2
 *     responses:
 *       201:
 *         description: Product added to cart successfully
 *       400:
 *         description: Invalid cart data
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
_.post("/create/cart", createCart);

/**
 * @swagger
 * /api/v1/user/cart/incredecre:
 *   post:
 *     summary: Increase or decrease cart quantity
 *     description: Update the quantity of a product in the user's shopping cart.
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               product:
 *                 type: string
 *                 example: 65f123456789abcdef123456
 *               quantity:
 *                 type: number
 *                 example: 1
 *     responses:
 *       200:
 *         description: Cart quantity updated successfully
 *       400:
 *         description: Invalid quantity or product
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Cart or product not found
 *       500:
 *         description: Internal server error
 */
_.post("/cart/incredecre", increDecre);

/**
 * @swagger
 * /api/v1/user/get/cart:
 *   get:
 *     summary: Get user cart
 *     description: Retrieve all products available in the authenticated user's cart.
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Cart fetched successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Cart not found
 *       500:
 *         description: Internal server error
 */
_.get("/get/cart", getCart);

/**
 * @swagger
 * /api/v1/user/payment/create:
 *   post:
 *     summary: Create a new payment
 *     description: Create a payment request and generate a payment gateway URL using AamarPay.
 *     tags: [Payment]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               desc:
 *                 type: string
 *                 example: Product purchase
 *               cus_name:
 *                 type: string
 *                 example: Mostofa Zaman
 *               cus_email:
 *                 type: string
 *                 example: mostofa@gmail.com
 *               cus_add1:
 *                 type: string
 *                 example: Dhaka
 *               cus_add2:
 *                 type: string
 *                 example: Bangladesh
 *               cus_city:
 *                 type: string
 *                 example: Dhaka
 *               cus_state:
 *                 type: string
 *                 example: Dhaka
 *               cus_postcode:
 *                 type: string
 *                 example: "1200"
 *               cus_phone:
 *                 type: string
 *                 example: "01712345678"
 *               coupon:
 *                 type: string
 *                 example: SAVE10
 *     responses:
 *       200:
 *         description: Payment initiated successfully
 *       400:
 *         description: Invalid payment information
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Payment creation failed
 */
_.post("/payment/create", paymentCreateController);

/**
 * @swagger
 * /api/v1/user/verify/payment/{tran_id}:
 *   get:
 *     summary: Verify payment
 *     description: Verify the payment transaction status using the transaction ID.
 *     tags: [Payment]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tran_id
 *         required: true
 *         schema:
 *           type: string
 *         description: Payment transaction ID
 *         example: TXN123456789
 *     responses:
 *       200:
 *         description: Payment verified successfully
 *       400:
 *         description: Payment verification failed
 *       404:
 *         description: Transaction not found
 *       500:
 *         description: Internal server error
 */
_.get("/verify/payment/:tran_id", paymentVerificationController);

/**
 * @swagger
 * /api/v1/user/reorder/{orderId}:
 *   post:
 *     summary: Reorder previous order
 *     description: Add products from a previous order back to the user's shopping cart.
 *     tags: [Order]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *         description: Previous order ID
 *         example: 65f123456789abcdef123456
 *     responses:
 *       200:
 *         description: Previous order products added to cart successfully
 *       400:
 *         description: Products are unavailable or stock is insufficient
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Order not found
 *       500:
 *         description: Internal server error
 */
_.post("/reorder/:orderid", reOrderController);

_.get('/get/order/:id',getAllOrdersController)

_.post('/rating',ratingController)

module.exports = _;
