const Product = require('../models/Product');
const Category = require('../models/Category');
const Attribute = require('../models/Attribute');
const validationService = require('../services/validationService');

// Create new product
const createProduct = async (req, res) => {
  try {
    const { name, description, categoryId, basePrice, sku, attributes } = req.body;

    // Verify category exists
    const category = await Category.findById(categoryId);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Check if SKU already exists
    const existingSKU = await Product.findOne({ sku: sku.toUpperCase() });
    if (existingSKU) {
      return res.status(400).json({
        success: false,
        message: 'Product with this SKU already exists'
      });
    }

    // Validate attributes against category requirements
    const validationResult = await validationService.validateProductAttributes(attributes || {}, categoryId);
    if (!validationResult.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Attribute validation failed',
        errors: validationResult.errors
      });
    }

    const product = new Product({
      name: name.trim(),
      description: description?.trim(),
      categoryId,
      basePrice,
      sku: sku.toUpperCase(),
      attributes: attributes || {}
    });

    await product.save();

    // Populate category info
    await product.populate('categoryId', 'name description');

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Failed to create product',
      error: error.message
    });
  }
};

// Get all products
const getAllProducts = async (req, res) => {
  try {
    const { 
      categoryId, 
      isActive = true, 
      page = 1, 
      limit = 10,
      search 
    } = req.query;

    const filter = {};
    
    // Filter by category
    if (categoryId) {
      filter.categoryId = categoryId;
    }
    
    // Filter by active status
    if (isActive !== 'all') {
      filter.isActive = isActive === 'true';
    }
    
    // Search functionality
    if (search) {
      filter.$text = { $search: search };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const products = await Product.find(filter);