const mongoose = require('mongoose');

const dealNoteSchema = new mongoose.Schema(
  {
    deal: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Deal',
      required: true,
      index: true,
    },
    message: {
      type: String,
      required: [true, 'Note message is required'],
      trim: true,
      maxlength: 2000,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    tenantId: { type: String, required: true, index: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('DealNote', dealNoteSchema);
