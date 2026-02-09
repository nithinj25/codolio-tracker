import { useMemo, useState } from 'react';
import type React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useSheetStore } from '../store/useSheetStore';
import { GitGraph, Binary, Workflow, Trophy, Pencil, Trash2, GripVertical } from 'lucide-react';
import clsx from 'clsx';

const ICON_MAP: Record<string, any> = {
  'graphs': GitGraph,
  'dp': Workflow,
  'trees': Binary,
  'default': Trophy 
};

export const Dashboard = () => {
  const { topics, questions, addTopic, updateTopic, deleteTopic, reorderTopics } = useSheetStore();
  const sensors = useSensors(useSensor(PointerSensor));
  const [activeTopic, setActiveTopic] = useState<{ id: string; title: string; description?: string } | null>(
    null,
  );

  const getProgress = (topicId: string) => {
    const topicQuestions = questions.filter(q => q.topicId === topicId);
    if (topicQuestions.length === 0) return 0;
    const solved = topicQuestions.filter(q => q.isCompleted).length;
    return Math.round((solved / topicQuestions.length) * 100);
  };

  const sortedTopics = useMemo(
    () => [...topics].sort((a, b) => a.order - b.order),
    [topics],
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) {
      setActiveTopic(null);
      return;
    }

    reorderTopics(active.id as string, over.id as string);
    setActiveTopic(null);
  };

  const handleDragStart = (event: DragStartEvent) => {
    const topic = topics.find((item) => item.id === event.active.id);
    if (topic) {
      setActiveTopic({ id: topic.id, title: topic.title, description: topic.description });
    }
  };

  return (
    <div className="relative max-w-6xl mx-auto px-6 pb-20 pt-16 sm:px-8">
      <header className="mb-12 text-left">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-purple-300/70">Codolio DSA</p>
        <h1 className="mt-4 text-4xl font-semibold text-white sm:text-5xl">DSA Tracker</h1>
        <p className="mt-3 max-w-2xl text-base text-gray-400 sm:text-lg">
          Select a topic to start solving. Reorder your roadmap like a live board.
        </p>
      </header>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={sortedTopics.map((topic) => topic.id)} strategy={verticalListSortingStrategy}>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
            {sortedTopics.map((topic, index) => (
              <TopicCard
                key={topic.id}
                topicId={topic.id}
                title={topic.title}
                description={topic.description}
                progress={getProgress(topic.id)}
                icon={ICON_MAP[topic.id] || ICON_MAP['default']}
                index={index}
                onUpdate={updateTopic}
                onDelete={deleteTopic}
              />
            ))}
            <button
              onClick={() => {
                const title = prompt("Enter Topic Name");
                if (title) addTopic(title, "New Topic");
              }}
              className="h-64 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] text-gray-400 transition-all duration-300 hover:-translate-y-2 hover:border-white/30 hover:text-white hover:shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
            >
              <span className="text-2xl">+</span>
              <span className="mt-2 font-medium">Add New Topic</span>
            </button>
          </div>
        </SortableContext>
        <DragOverlay>
          {activeTopic ? (
            <div className="h-64 w-[320px] rounded-2xl border border-purple-500/60 bg-[#1a1a1f] p-7 shadow-[0_30px_70px_rgba(0,0,0,0.6)]">
              <div className="mb-6 flex items-start justify-between">
                <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-purple-300">
                  <Trophy size={24} />
                </div>
                <span className="text-2xl font-semibold text-white/30">0%</span>
              </div>
              <h3 className="text-xl font-semibold text-white">{activeTopic.title}</h3>
              <p className="mt-1 text-sm text-gray-400">
                {activeTopic.description ?? 'Keep moving forward.'}
              </p>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
};

const TopicCard = ({
  topicId,
  title,
  description,
  progress,
  icon: Icon,
  index,
  onUpdate,
  onDelete,
}: {
  topicId: string;
  title: string;
  description?: string;
  progress: number;
  icon: React.ComponentType<{ size?: number }>;
  index: number;
  onUpdate: (id: string, updates: { title?: string; description?: string }) => void;
  onDelete: (id: string) => void;
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [nextTitle, setNextTitle] = useState(title);
  const [nextDescription, setNextDescription] = useState(description ?? '');

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: topicId,
    data: { type: 'Topic' },
    transition: {
      duration: 320,
      easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)',
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleSave = () => {
    const trimmedTitle = nextTitle.trim();
    if (!trimmedTitle) {
      return;
    }

    onUpdate(topicId, { title: trimmedTitle, description: nextDescription.trim() || undefined });
    setIsEditing(false);
  };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      layout
      transition={{
        delay: index * 0.1,
        layout: { duration: 0.35, ease: [0.2, 0.8, 0.2, 1] },
      }}
      className={clsx(
        "group relative h-64 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-7 pb-20 text-left shadow-[0_0_0_1px_rgba(255,255,255,0.02)] transition-all duration-300 hover:-translate-y-2 hover:border-white/20 hover:shadow-[0_24px_60px_rgba(0,0,0,0.45)] will-change-transform",
        isDragging && "border-dashed border-purple-500/60 bg-white/5 opacity-40 shadow-[0_28px_70px_rgba(0,0,0,0.55)]",
      )}
    >
      <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-purple-500/20 blur-2xl transition-all duration-300 group-hover:opacity-100 group-hover:scale-110" />
      <div className="flex h-full flex-col">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <button
              {...attributes}
              {...listeners}
              className="rounded-lg border border-white/10 bg-white/5 p-2 text-gray-400 transition-colors hover:border-purple-400/50 hover:bg-purple-500 hover:text-white"
              aria-label="Drag topic"
            >
              <GripVertical size={16} />
            </button>
            <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-purple-300 transition-colors group-hover:border-purple-400/50 group-hover:bg-purple-500 group-hover:text-white">
              <Icon size={24} />
            </div>
          </div>
          <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-semibold text-white/70">
            {progress}%
          </span>
        </div>

        <div className="mt-6 flex-1">
          {isEditing ? (
            <div className="space-y-2">
              <input
                value={nextTitle}
                onChange={(event) => setNextTitle(event.target.value)}
                className="w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm text-white focus:border-purple-500 focus:outline-none"
              />
              <input
                value={nextDescription}
                onChange={(event) => setNextDescription(event.target.value)}
                className="w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-xs text-gray-200 focus:border-purple-500 focus:outline-none"
                placeholder="Description"
              />
            </div>
          ) : (
            <Link to={`/topic/${topicId}`}>
              <h3 className="max-h-[3.2rem] overflow-hidden text-xl font-semibold leading-tight text-white">
                {title}
              </h3>
              <p className="mt-1 max-h-[2.6rem] overflow-hidden text-sm leading-snug text-gray-400">
                {description ?? 'Keep moving forward.'}
              </p>
            </Link>
          )}
        </div>

        <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-white/20 ring-1 ring-white/10 transition-opacity duration-200 group-hover:opacity-0">
          <div
            className="h-full bg-gradient-to-r from-purple-400 via-purple-500 to-indigo-400 transition-all duration-500"
            style={{ width: progress > 0 ? `${progress}%` : '6px' }}
          />
        </div>
      </div>

      <div className="absolute inset-x-6 bottom-5 flex min-h-[34px] items-center gap-2 px-1 py-1 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-hover:pointer-events-auto pointer-events-none">
        {isEditing ? (
          <button
            onClick={handleSave}
            className="rounded-lg bg-purple-500/90 px-2.5 py-1 text-xs font-semibold text-white"
          >
            Save
          </button>
        ) : (
          <button
            onClick={() => {
              setNextTitle(title);
              setNextDescription(description ?? '');
              setIsEditing(true);
            }}
            className="rounded-lg border border-white/10 bg-white/10 px-2.5 py-1 text-xs font-semibold text-white/80 transition-colors hover:border-white/30 hover:bg-white/15 hover:text-white"
          >
            <Pencil size={12} className="inline-block" /> Edit
          </button>
        )}
        <button
          onClick={() => onDelete(topicId)}
          className="rounded-lg border border-red-500/20 bg-red-500/10 px-2.5 py-1 text-xs font-semibold text-red-300 transition-colors hover:border-red-400/60 hover:bg-red-500/20 hover:text-red-200"
        >
          <Trash2 size={12} className="inline-block" /> Delete
        </button>
      </div>
    </motion.div>
  );
};