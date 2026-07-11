const express = require('express');
const {
  createStage,
  getStages,
  updateStage,
  deleteStage,
  reorderStages,
} = require('../controllers/stageController');
const {
  createStageValidation,
  updateStageValidation,
  reorderStagesValidation,
} = require('../validators/stageValidator');
const validate = require('../middlewares/validate');
const { protect } = require('../middlewares/auth');

const router = express.Router();
router.use(protect);

router.post('/', createStageValidation, validate, createStage);
router.get('/', getStages);
router.patch('/reorder', reorderStagesValidation, validate, reorderStages);
router.patch('/:id', updateStageValidation, validate, updateStage);
router.delete('/:id', deleteStage);

module.exports = router;
