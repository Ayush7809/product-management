const mongoose = require('mongoose');

const attributeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Attribute name is required'],
    trim: true,
    maxlength: [50, 'Attribute name cannot exceed 50 characters']
  },
  dataType: {
    type: String,
    required: [true, 'Data type is required'],
    enum: ['string', 'number', 'boolean', 'select'],
    default: 'string'
  },
  isRequired: {
    type: Boolean,
    default: false
  },
  validationRules: {
    min: {
      type: Number,
      default: null
    },
    max: {
      type: Number,
      default: null
    },
    options: [{
      type: String,
      trim: true
    }]
  },
  categoryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Category ID is required']
  }
}, {
  timestamps: true
});

// Compound index for category-attribute queries
attributeSchema.index({ categoryId: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Attribute', attributeSchema);