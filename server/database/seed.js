require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Pipeline = require('../models/Pipeline');
const Stage = require('../models/Stage');
const Deal = require('../models/Deal');
const { mongoUri } = require('../config/env');
const { createDefaultStages } = require('../services/pipelineService');

const tenantId = 'demo_tenant_001';

const seed = async () => {
  try {
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');

    let admin = await User.findOne({ email: 'admin@crm.com' });
    if (!admin) {
      admin = await User.create({
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@crm.com',
        password: 'admin123',
        tenantId,
        role: 'admin',
      });

      await User.create({
        firstName: 'Sales',
        lastName: 'Rep',
        email: 'sales@crm.com',
        password: 'sales123',
        tenantId,
        role: 'sales',
      });
      console.log('Users created.');
    }

    let pipeline = await Pipeline.findOne({ tenantId, isDefault: true });
    if (!pipeline) {
      pipeline = await Pipeline.create({
        name: 'Sales Pipeline',
        description: 'Default sales pipeline for managing deals',
        isDefault: true,
        tenantId,
        createdBy: admin._id,
      });
      await createDefaultStages(pipeline._id, tenantId);
      console.log('Default pipeline created with stages.');
    }

    const stages = await Stage.find({ pipelineId: pipeline._id }).sort({ position: 1 });
    const dealCount = await Deal.countDocuments({ tenantId });
    if (dealCount === 0 && stages.length > 0) {
      const sampleDeals = [
        { title: 'Acme Enterprise License', company: 'Acme Corp', value: 50000, stageIdx: 2, priority: 'High' },
        { title: 'TechStart SaaS Package', company: 'TechStart Inc', value: 12000, stageIdx: 1, priority: 'Medium' },
        { title: 'Global Retail Platform', company: 'Global Retail', value: 85000, stageIdx: 4, priority: 'Urgent' },
        { title: 'HealthPlus Integration', company: 'HealthPlus', value: 35000, stageIdx: 3, priority: 'High' },
        { title: 'EduLearn Annual Contract', company: 'EduLearn', value: 8000, stageIdx: 0, priority: 'Low' },
      ];

      for (let i = 0; i < sampleDeals.length; i++) {
        const s = sampleDeals[i];
        const stage = stages[s.stageIdx] || stages[0];
        await Deal.create({
          dealNumber: `DEAL-${String(i + 1).padStart(5, '0')}`,
          title: s.title,
          company: s.company,
          pipelineId: pipeline._id,
          stageId: stage._id,
          owner: admin._id,
          estimatedValue: s.value,
          probability: stage.probability,
          priority: s.priority,
          source: 'Website',
          status: 'Open',
          expectedCloseDate: new Date(Date.now() + (30 + i * 15) * 24 * 60 * 60 * 1000),
          tenantId,
          createdBy: admin._id,
          updatedBy: admin._id,
        });
      }
      console.log('Sample deals created.');
    }

    console.log('Seed completed!');
    console.log('Demo accounts:');
    console.log('  admin@crm.com / admin123');
    console.log('  sales@crm.com / sales123');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seed();
