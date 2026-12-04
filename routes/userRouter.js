const express = require("express");
const { userController } = require("../controllers/userController");
const { paymentCreateController } = require("../controllers/paymentController");

const _ = express.Router();

_.get("/alluser",userController);

_.post('/payment/create', paymentCreateController)


module.exports = _;