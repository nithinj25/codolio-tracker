import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragOverEvent,
  type DragEndEvent,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { ArrowLeft, Plus } from 'lucide-react';
import { useSheetStore } from '../store/useSheetStore';
import type { Question, SubTopic } from '../types';
import { SubTopicContainer } from '../components/sheet/SubTopicContainer';
import { QuestionItem } from '../components/sheet/QuestionItem';

export const TopicPage = () => {
  const { topicId } = useParams<{ topicId: string }>();
  const {
    topics,
    subTopics,
    questions,
    reorderQuestions,
    reorderSubTopics,
    moveQuestionToSubTopic,
    addSubTopic,
  } = useSheetStore();

  const currentTopic = topics.find(t => t.id === topicId);
  const currentSubTopics = subTopics.filter(st => st.topicId === topicId);

  const [activeQuestion, setActiveQuestion] = useState<Question | null>(null);
  const [activeSubTopic, setActiveSubTopic] = useState<SubTopic | null>(null);
  const sensors = useSensors(useSensor(PointerSensor), useSensor(KeyboardSensor));

  if (!currentTopic) return <div className="p-10 text-white">Topic not found</div>;

  const handleDragStart = (event: DragStartEvent) => {
    const activeType = event.active.data.current?.type;
    if (activeType === 'Question') {
      const q = questions.find(q => q.id === event.active.id);
      if (q) setActiveQuestion(q);
    }

    if (activeType === 'SubTopic') {
      const subTopic = subTopics.find((item) => item.id === event.active.id);
      if (subTopic) setActiveSubTopic(subTopic);
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;
    if (active.data.current?.type !== 'Question') {
      return;
    }

    const dropData = over.data.current;
    if (dropData?.type === 'SubTopicDrop') {
      moveQuestionToSubTopic(active.id as string, dropData.subTopicId as string);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) {
      setActiveQuestion(null);
      return;
    }

    const activeType = active.data.current?.type;
    const overType = over.data.current?.type;

    if (activeType === 'Question' && overType === 'Question' && active.id !== over.id) {
      reorderQuestions(active.id as string, over.id as string);
    }

    if (activeType === 'SubTopic' && overType === 'SubTopic' && active.id !== over.id) {
      reorderSubTopics(active.data.current?.topicId as string, active.id as string, over.id as string);
    }

    setActiveQuestion(null);
    setActiveSubTopic(null);
  };

  return (
    <div className="mx-auto min-h-screen max-w-6xl px-6 pb-20 pt-10 sm:px-8">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
        <div className="flex items-center gap-4">
          <Link
            to="/"
            className="rounded-full border border-white/10 bg-white/5 p-2 text-gray-400 transition-colors hover:border-white/30 hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft size={20} />
          </Link>
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-purple-300/70">Topic</p>
            <h1 className="text-3xl font-semibold text-white sm:text-4xl">{currentTopic.title}</h1>
          </div>
        </div>
        <button
          onClick={() => {
             const title = prompt("Enter Sub-Topic Title");
             if(title) addSubTopic(topicId!, title);
          }}
          className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white transition-colors hover:border-purple-400/50 hover:bg-purple-500"
        >
          <Plus size={16} /> Add Section
        </button>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={currentSubTopics.map((subTopic) => subTopic.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-6 pb-20">
            {currentSubTopics
              .sort((a, b) => a.order - b.order)
              .map((subTopic) => (
                <SubTopicContainer
                  key={subTopic.id}
                  subTopic={subTopic}
                  questions={questions.filter(q => q.subTopicId === subTopic.id)}
                />
              ))}
          </div>
        </SortableContext>
        <DragOverlay>
          {activeQuestion ? (
            <div className="opacity-90 rotate-2">
              <QuestionItem question={activeQuestion} isOverlay />
            </div>
          ) : null}
          {!activeQuestion && activeSubTopic ? (
            <div className="w-[520px] rounded-xl border border-purple-500/60 bg-[#16161a] p-4 shadow-[0_30px_70px_rgba(0,0,0,0.6)]">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white">{activeSubTopic.title}</h2>
                <span className="text-xs text-gray-400">Moving section</span>
              </div>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
};