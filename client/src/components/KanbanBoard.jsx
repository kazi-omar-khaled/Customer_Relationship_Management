import { DndContext, DragOverlay, PointerSensor, useSensor, useSensors, closestCorners } from '@dnd-kit/core';
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { pipelinesAPI, dealsAPI } from '../services/pipelineService';
import KanbanColumn from './KanbanColumn';
import DealCard from './DealCard';
import PipelineSelector from './PipelineSelector';
import { SkeletonKanban } from './SkeletonLoader';
import EmptyState from './EmptyState';
import { FiPlus } from 'react-icons/fi';

const KanbanBoard = () => {
  const navigate = useNavigate();
  const [pipelines, setPipelines] = useState([]);
  const [selectedPipelineId, setSelectedPipelineId] = useState('');
  const [stages, setStages] = useState([]);
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeDeal, setActiveDeal] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const fetchPipelines = useCallback(async () => {
    try {
      const res = await pipelinesAPI.getAll();
      const list = res.data.data.pipelines;
      setPipelines(list);
      if (!selectedPipelineId && list.length > 0) {
        const defaultP = list.find((p) => p.isDefault) || list[0];
        setSelectedPipelineId(defaultP._id);
        setStages(defaultP.stages || []);
      }
    } catch (error) {
      console.error(error);
    }
  }, [selectedPipelineId]);

  const fetchDeals = useCallback(async () => {
    if (!selectedPipelineId) return;
    setLoading(true);
    try {
      const res = await dealsAPI.getKanban({ pipelineId: selectedPipelineId });
      setDeals(res.data.data.deals);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [selectedPipelineId]);

  useEffect(() => { fetchPipelines(); }, [fetchPipelines]);
  useEffect(() => { fetchDeals(); }, [fetchDeals]);

  const handlePipelineChange = (pipelineId) => {
    setSelectedPipelineId(pipelineId);
    const pipeline = pipelines.find((p) => p._id === pipelineId);
    setStages(pipeline?.stages || []);
  };

  const getDealsForStage = (stageId) =>
    deals.filter((d) => d.stageId?._id === stageId || d.stageId === stageId);

  const handleDragStart = (event) => {
    const deal = deals.find((d) => d._id === event.active.id);
    setActiveDeal(deal);
  };

  const handleDragEnd = async (event) => {
    setActiveDeal(null);
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const dealId = active.id;
    const newStageId = over.id;
    const deal = deals.find((d) => d._id === dealId);
    if (!deal || (deal.stageId?._id || deal.stageId) === newStageId) return;

    const newStage = stages.find((s) => s._id === newStageId);
    if (!newStage) return;

    setDeals((prev) =>
      prev.map((d) =>
        d._id === dealId
          ? { ...d, stageId: newStage, probability: newStage.probability }
          : d
      )
    );

    try {
      await dealsAPI.move(dealId, { stageId: newStageId });
      toast.success(`Moved to ${newStage.name}`);
    } catch (error) {
      fetchDeals();
    }
  };

  const handleDealClick = (dealId) => navigate(`/deals/${dealId}`);

  if (!loading && pipelines.length === 0) {
    return (
      <EmptyState
        title="No pipelines yet"
        description="Create your first sales pipeline to get started"
        action={
          <button onClick={() => navigate('/pipeline/new')} className="btn-primary">
            <FiPlus className="h-4 w-4" /> Create Pipeline
          </button>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <PipelineSelector
          pipelines={pipelines}
          selectedId={selectedPipelineId}
          onChange={handlePipelineChange}
        />
        <div className="flex gap-2">
          <button onClick={() => navigate('/deals/new')} className="btn-primary">
            <FiPlus className="h-4 w-4" /> New Deal
          </button>
        </div>
      </div>

      {loading ? (
        <SkeletonKanban />
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-4 overflow-x-auto pb-4 min-h-[400px]">
            {stages.map((stage) => (
              <KanbanColumn
                key={stage._id}
                stage={stage}
                deals={getDealsForStage(stage._id)}
                activeDealId={activeDeal?._id}
              />
            ))}
          </div>
          <DragOverlay>
            {activeDeal ? <DealCard deal={activeDeal} isDragging /> : null}
          </DragOverlay>
        </DndContext>
      )}
    </div>
  );
};

export default KanbanBoard;
