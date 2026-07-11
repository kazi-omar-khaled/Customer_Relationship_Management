const express = require('express');
const {
  createPipeline,
  getPipelines,
  getPipelineById,
  updatePipeline,
  deletePipeline,
} = require('../controllers/pipelineController');
const {
  createPipelineValidation,
  updatePipelineValidation,
} = require('../validators/pipelineValidator');
const validate = require('../middlewares/validate');
const { protect } = require('../middlewares/auth');

const router = express.Router();
router.use(protect);

router.post('/', createPipelineValidation, validate, createPipeline);
router.get('/', getPipelines);
router.get('/:id', getPipelineById);
router.patch('/:id', updatePipelineValidation, validate, updatePipeline);
router.delete('/:id', deletePipeline);

module.exports = router;
