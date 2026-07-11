import KanbanBoard from '../components/KanbanBoard';

const PipelineBoard = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Kanban Board</h1>
      <p className="text-gray-500 mt-1">Drag and drop deals between stages</p>
    </div>
    <KanbanBoard />
  </div>
);

export default PipelineBoard;
