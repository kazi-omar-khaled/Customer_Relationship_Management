const { body } = require('express-validator');

const createNoteValidation = [
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Note message is required')
    .isLength({ max: 2000 })
    .withMessage('Note must not exceed 2000 characters'),
];

const updateNoteValidation = [
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Note message is required')
    .isLength({ max: 2000 }),
];

module.exports = { createNoteValidation, updateNoteValidation };
