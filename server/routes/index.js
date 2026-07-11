const express = require('express');
const authRoutes = require('./authRoutes');
const leadRoutes = require('./leadRoutes');
const { leadNoteRoutes, noteRoutes } = require('./noteRoutes');
const pipelineRoutes = require('./pipelineRoutes');
const stageRoutes = require('./stageRoutes');
const { dealRoutes, dealNoteRoutes } = require('./dealRoutes');
const emailRoutes = require('./emailRoutes');
const crmActivityRoutes = require('./crmActivityRoutes');
const reportRoutes = require('./reportRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/leads', leadRoutes);
router.use('/leads', leadNoteRoutes);
router.use('/notes', noteRoutes);
router.use('/pipelines', pipelineRoutes);
router.use('/stages', stageRoutes);
router.use('/deals', dealRoutes);
router.use('/deal-notes', dealNoteRoutes);
router.use('/email', emailRoutes);
router.use('/activities', crmActivityRoutes);
router.use('/reports', reportRoutes);

module.exports = router;
