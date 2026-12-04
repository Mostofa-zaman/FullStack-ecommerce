const express = require("express");
const { userController } = require("../controllers/userController");
const {
  paymentCreateController,
  paymentVerificationController,
  reOrderController,
} = require("../controllers/paymentController");
const {
  createCart,
  increDecre,
  getCart,
} = require("../controllers/cartController");

const _ = express.Router();

_.get("/alluser", userController);

_.post("/create/cart", createCart);

_.post("/cart/incredecre", increDecre);
_.get("/get/cart", getCart);

_.post("/payment/create", paymentCreateController);
_.get("/verify/payment/:tran_id", paymentVerificationController);

_.post("/reorder/:orderId", reOrderController);
module.exports = _;
