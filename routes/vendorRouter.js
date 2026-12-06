const express = require("express");
const { createCategory, allCategories, createSubCategory,allSubCategories,allCategoryWiseSubCategories, allOwnerWiseCategories } = require("../controllers/vendorController");
const { createProduct, allproducts, deleteProduct, categoryWiseProducts, subCategoryWiseProducts, ownerWiseProducts, bulkProductUploadController, updatePorductController} = require("../controllers/productController");
const { createCouponController } = require("../controllers/CouponController");
const upload = require("../utils/multer");

const _ = express.Router();


/**
 * @swagger
 * /api/v1/user/create/category:
 *   post:
 *     summary: Create a new category
 *     description: Create a new product category
 *     tags:
 *       - Category
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 example: electronics
 *     responses:
 *       201:
 *         description: Category created successfully
 *       400:
 *         description: Category already exists
 *       401:
 *         description: Unauthorized
 */
_.post("/create/category", createCategory);


/**
 * @swagger
 * /api/v1/user/create/subcategory:
 *   post:
 *     summary: Create a new subcategory
 *     tags: [SubCategory]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Mobile Phones
 *               category:
 *                 type: string
 *                 example: 65f123456789abcdef123456
 *     responses:
 *       201:
 *         description: Subcategory created successfully
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Unauthorized
 */
_.post("/create/subcategory", createSubCategory);


/**
 * @swagger
 * /api/v1/user/allsubcategories:
 *   get:
 *     summary: Get all subcategories
 *     tags: [SubCategory]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All subcategories fetched successfully
 *       401:
 *         description: Unauthorized
 */
_.get("/allsubcategories", allSubCategories);


/**
 * @swagger
 * /api/v1/user/allcategorywisesubcategories/{id}:
 *   get:
 *     summary: Get subcategories by category ID
 *     tags: [SubCategory]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Category ID
 *     responses:
 *       200:
 *         description: Subcategories fetched successfully
 *       404:
 *         description: Category not found
 *       401:
 *         description: Unauthorized
 */
_.get("/allcategorywisesubcategories/:id", allCategoryWiseSubCategories);


/**
 * @swagger
 * /api/v1/user/allownerwisecategories/{id}:
 *   get:
 *     summary: Get categories by owner ID
 *     tags: [Category]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Owner ID
 *     responses:
 *       200:
 *         description: Owner-wise categories fetched successfully
 *       404:
 *         description: Owner not found
 *       401:
 *         description: Unauthorized
 */
_.get("/allownerwisecategories/:id", allOwnerWiseCategories);


/**
 * @swagger
 * /api/v1/user/allcategories:
 *   get:
 *     summary: Get all categories
 *     description: Get all product categories
 *     tags:
 *       - Category
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Categories fetched successfully
 *       401:
 *         description: Unauthorized
 */
_.get("/allcategories", allCategories);

// product routes

/**
 * @swagger
 * /api/v1/user/create/product:
 *   post:
 *     summary: Create a new product
 *     tags: [Product]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - price
 *             properties:
 *               title:
 *                 type: string
 *                 example: Samsung Galaxy A15
 *               description:
 *                 type: string
 *               shortDescription:
 *                 type: string
 *               price:
 *                 type: number
 *                 example: 20000
 *               discountPrice:
 *                 type: number
 *                 example: 18000
 *               stock:
 *                 type: number
 *                 example: 10
 *               category:
 *                 type: string
 *                 example: 65f123456789abcdef123456
 *               subCategory:
 *                 type: string
 *                 example: 65f123456789abcdef123457
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Product created successfully
 *       400:
 *         description: Invalid product data
 *       401:
 *         description: Unauthorized
 */
_.post('/create/product', upload.array("images"), createProduct);

/**
 * @swagger
 * /api/v1/user/single/product/update/{id}:
 *   post:
 *     summary: Update a product
 *     tags: [Product]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product ID
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               shortDescription:
 *                 type: string
 *               price:
 *                 type: number
 *               discountPrice:
 *                 type: number
 *               stock:
 *                 type: number
 *               isMain:
 *                 type: integer
 *                 example: 1
 *                 description: Image index to set as the main image
 *               deleteImage:
 *                 type: string
 *                 example: "[0,2]"
 *                 description: Image indexes to delete
 *               images:
 *                 type: string
 *                 format: binary
 *                 description: Upload one image
 *     responses:
 *       200:
 *         description: Product updated successfully
 *       404:
 *         description: Product not found
 *       401:
 *         description: Unauthorized
 */
_.post('/single/product/update/:id', upload.single("images"), updatePorductController);

/**
 * @swagger
 * /api/v1/user/all-products:
 *   get:
 *     summary: Get all products
 *     tags: [Product]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All products fetched successfully
 *       401:
 *         description: Unauthorized
 */
_.get("/all-products", allproducts);

/**
 * @swagger
 * /api/v1/user/delete-product/{id}:
 *   delete:
 *     summary: Delete a product
 *     tags: [Product]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product ID
 *     responses:
 *       200:
 *         description: Product deleted successfully
 *       404:
 *         description: Product not found
 *       401:
 *         description: Unauthorized
 */
_.delete("/delete-product/:id", deleteProduct);

/**
 * @swagger
 * /api/v1/user/category-products/{id}:
 *   get:
 *     summary: Get products by category ID
 *     tags: [Product]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Category ID
 *     responses:
 *       200:
 *         description: Category-wise products fetched successfully
 *       404:
 *         description: Category not found
 *       401:
 *         description: Unauthorized
 */
_.get("/category-products/:id", categoryWiseProducts);

/**
 * @swagger
 * /api/v1/user/subcategory-products/{id}:
 *   get:
 *     summary: Get products by subcategory ID
 *     tags: [Product]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Subcategory ID
 *     responses:
 *       200:
 *         description: Subcategory-wise products fetched successfully
 *       404:
 *         description: Subcategory not found
 *       401:
 *         description: Unauthorized
 */
_.get("/subcategory-products/:id", subCategoryWiseProducts);

/**
 * @swagger
 * /api/v1/user/owner-products/{id}:
 *   get:
 *     summary: Get products by owner ID
 *     tags: [Product]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Owner ID
 *     responses:
 *       200:
 *         description: Owner-wise products fetched successfully
 *       404:
 *         description: Owner not found
 *       401:
 *         description: Unauthorized
 */
_.get("/owner-products/:id", ownerWiseProducts);

// bulk product routes

/**
 * @swagger
 * /api/v1/user/bulk/product:
 *   post:
 *     summary: Upload multiple products using Excel file
 *     tags: [Product]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - files
 *             properties:
 *               files:
 *                 type: string
 *                 format: binary
 *                 description: Excel file containing product information
 *     responses:
 *       200:
 *         description: Products uploaded successfully
 *       400:
 *         description: Invalid Excel file
 *       401:
 *         description: Unauthorized
 */
_.post('/bulk/product', upload.single("files"), bulkProductUploadController);

/**
 * @swagger
 * /api/v1/user/coupon/create:
 *   post:
 *     summary: Create a new coupon
 *     tags: [Coupon]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - code
 *               - discountType
 *               - discountValue
 *             properties:
 *               code:
 *                 type: string
 *                 example: SAVE10
 *               discountType:
 *                 type: string
 *                 enum: [percent, fixed]
 *                 example: percent
 *               discountValue:
 *                 type: number
 *                 example: 10
 *               minPurchase:
 *                 type: number
 *                 example: 1000
 *               expireAt:
 *                 type: string
 *                 format: date-time
 *                 example: "2026-12-31T23:59:59.000Z"
 *     responses:
 *       201:
 *         description: Coupon created successfully
 *       400:
 *         description: Invalid coupon data
 *       401:
 *         description: Unauthorized
 */
_.post('/coupon/create', createCouponController);



module.exports = _;