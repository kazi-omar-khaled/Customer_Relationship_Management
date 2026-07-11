const express = require('express');
const {
  createNote,
  getNotes,
  updateNote,
  deleteNote,
} = require('../controllers/noteController');
const {
  createNoteValidation,
  updateNoteValidation,
} = require('../validators/noteValidator');
const validate = require('../middlewares/validate');
const { protect } = require('../middlewares/auth');

const router = express.Router();

router.use(protect);

router.post('/:id/notes', createNoteValidation, validate, createNote);
router.get('/:id/notes', getNotes);

module.exports = router;

const noteRouter = express.Router();
noteRouter.use(protect);
noteRouter.patch('/:id', updateNoteValidation, validate, updateNote);
noteRouter.delete('/:id', deleteNote);

module.exports = { leadNoteRoutes: router, noteRoutes: noteRouter };
