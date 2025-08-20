const Attribute = require('../models/Attribute');
const Category = require('../models/Category');
const Product = require('../models/Product');

// Create new attribute
const createAttribute = async (req, res) => {
  try {
    const { name, dataType, isRequired, validationRules, categoryId } = req.body;

    // Verify category exists
    const category = await Category.findById(categoryId);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Check if attribute already exists for this category
    const existingAttribute = await Attribute.findOne({
      name: name.trim(),
      categoryId
    });
    if (existingAttribute) {
      return res.status(400).json({
        success: false,
        message: 'Attribute with this name already exists for this category'
      });
    }

    const attribute = new Attribute({
      name: name.trim(),
      dataType,
      isRequired: isRequired || false,
      validationRules: validationRules || {},
      categoryId
    });

    await attribute.save();

    res.status(201).json({
      success: true,
      message: 'Attribute created successfully',
      data: attribute
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Failed to create attribute',
      error: error.message
    });
  }
};

// Get attributes by category
const getAttributesByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;

    // Verify category exists
    const category = await Category.findById(categoryId);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    const attributes = await Attribute.find({ categoryId }).sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: attributes.length,
      data: attributes
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch attributes',
      error: error.message
    });
  }
};

// Update attribute
const updateAttribute = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, dataType, isRequired, validationRules } = req.body;

    const attribute = await Attribute.findById(id);
    if (!attribute) {
      return res.status(404).json({
        success: false,
        message: 'Attribute not found'
      });
    }

    // Check if new name conflicts with existing attribute in same category
    if (name && name.trim() !== attribute.name) {
      const existingAttribute = await Attribute.findOne({
        name: name.trim(),
        categoryId: attribute.categoryId,
        _id: { $ne: id }
      });
      if (existingAttribute) {
        return res.status(400).json({
          success: false,
          message: 'Attribute with this name already exists for this category'
        });
      }
    }

    // Update fields
    if (name) attribute.name = name.trim();
    if (dataType) attribute.dataType = dataType;
    if (isRequired !== undefined) attribute.isRequired = isRequired;
    if (validationRules) attribute.validationRules = validationRules;

    await attribute.save();

    res.status(200).json({
      success: true,
      message: 'Attribute updated successfully',
      data: attribute
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Failed to update attribute',
      error: error.message
    });
  }
};

// Delete attribute
const deleteAttribute = async (req, res) => {
  try {
    const { id } = req.params;

    const attribute = await Attribute.findById(id);
    if (!attribute) {
      return res.status(404).json({
        success: false,
        message: 'Attribute not found'
      });
    }

    // Check if any products use this attribute
    const productsWithAttribute = await Product.find({
      categoryId: attribute.categoryId,
      [`attributes.${attribute.name}`]: { $exists: true }
    });

    if (productsWithAttribute.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete attribute. It is used by ${productsWithAttribute.length} products.`
      });
    }

    await Attribute.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Attribute deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete attribute',
      error: error.message
    });
  }
};

module.exports = {
  createAttribute,
  getAttributesByCategory,
  updateAttribute,
  deleteAttribute
};