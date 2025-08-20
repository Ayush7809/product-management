const express = require('express');
const router = express.Router();
const Attribute = require('../models/Attribute');

// GET all attributes
router.get('/', async (req, res) => {
  try {
    const { categoryId } = req.query;
    const filter = categoryId ? { categoryId } : {};
    
    const attributes = await Attribute.find(filter)
      .populate('categoryId', 'name')
      .sort({ name: 1 });
    
    res.json({
      success: true,
      data: attributes
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching attributes',
      error: error.message
    });
  }
});

// GET attributes by category ID
router.get('/category/:categoryId', async (req, res) => {
  try {
    const attributes = await Attribute.find({ categoryId: req.params.categoryId })
      .populate('categoryId', 'name')
      .sort({ name: 1 });
    
    res.json({
      success: true,
      data: attributes
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching attributes for category',
      error: error.message
    });
  }
});

// GET attribute by ID
router.get('/:id', async (req, res) => {
  try {
    const attribute = await Attribute.findById(req.params.id).populate('categoryId', 'name');
    if (!attribute) {
      return res.status(404).json({
        success: false,
        message: 'Attribute not found'
      });
    }
    res.json({
      success: true,
      data: attribute
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching attribute',
      error: error.message
    });
  }
});

// POST create new attribute
router.post('/', async (req, res) => {
  try {
    const { name, dataType, isRequired, validationRules, categoryId } = req.body;
    
    const attribute = new Attribute({
      name,
      dataType,
      isRequired,
      validationRules,
      categoryId
    });
    
    const savedAttribute = await attribute.save();
    const populatedAttribute = await Attribute.findById(savedAttribute._id).populate('categoryId', 'name');
    
    res.status(201).json({
      success: true,
      data: populatedAttribute,
      message: 'Attribute created successfully'
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Attribute name already exists for this category'
      });
    }
    res.status(400).json({
      success: false,
      message: 'Error creating attribute',
      error: error.message
    });
  }
});

// PUT update attribute
router.put('/:id', async (req, res) => {
  try {
    const { name, dataType, isRequired, validationRules } = req.body;
    
    const attribute = await Attribute.findByIdAndUpdate(
      req.params.id,
      { name, dataType, isRequired, validationRules },
      { new: true, runValidators: true }
    ).populate('categoryId', 'name');
    
    if (!attribute) {
      return res.status(404).json({
        success: false,
        message: 'Attribute not found'
      });
    }
    
    res.json({
      success: true,
      data: attribute,
      message: 'Attribute updated successfully'
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Attribute name already exists for this category'
      });
    }
    res.status(400).json({
      success: false,
      message: 'Error updating attribute',
      error: error.message
    });
  }
});

// DELETE attribute
router.delete('/:id', async (req, res) => {
  try {
    const attribute = await Attribute.findByIdAndDelete(req.params.id);
    
    if (!attribute) {
      return res.status(404).json({
        success: false,
        message: 'Attribute not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Attribute deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting attribute',
      error: error.message
    });
  }
});

module.exports = router;