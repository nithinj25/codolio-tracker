import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ExternalLink, GripVertical, Pencil, Trash2 } from 'lucide-react';
import { type Question } from '../../types';
import { useSheetStore } from '../../store/useSheetStore';
import clsx from 'clsx';

interface Props {
  question: Question;
  isOverlay?: boolean;
}

export const QuestionItem = ({ question, isOverlay }: Props) => {
  const { toggleQuestion, deleteQuestion, updateQuestion } = useSheetStore();
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(question.title);
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: question.id,
    data: { type: 'Question', question },
    transition: {
      duration: 200,
      easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)',
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={clsx(
        "group flex items-center justify-between p-3 rounded-lg border mb-2 bg-[#1A1A1C] transition-all duration-200 will-change-transform",
        isDragging
          ? "opacity-40 border-dashed border-purple-500 shadow-[0_16px_40px_rgba(0,0,0,0.45)] z-50"
          : "border-white/5 hover:border-white/10",
        isOverlay && "shadow-2xl border-purple-500 scale-105 cursor-grabbing"
      )}
    >
      <div className="flex items-center gap-3 flex-1">
        {/* Drag Handle */}
        <button {...attributes} {...listeners} className="cursor-grab text-gray-600 hover:text-gray-300">
          <GripVertical size={16} />
        </button>

        {/* Checkbox */}
        <input
          type="checkbox"
          checked={question.isCompleted}
          onChange={() => toggleQuestion(question.id)}
          className="w-4 h-4 rounded border-gray-600 bg-transparent text-purple-600 focus:ring-purple-500 focus:ring-offset-gray-900"
        />

        {isEditing ? (
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="flex-1 rounded-md border border-white/10 bg-black/40 px-2 py-1 text-xs text-white focus:border-purple-500 focus:outline-none"
          />
        ) : (
          <span className={clsx(
            "text-sm font-medium transition-all",
            question.isCompleted ? "text-gray-500 line-through" : "text-gray-200"
          )}>
            {question.title}
          </span>
        )}
        
        {/* Difficulty Badge */}
        <span className={clsx(
          "text-[10px] px-1.5 py-0.5 rounded border ml-2",
          question.difficulty === 'Easy' ? "bg-green-500/10 text-green-400 border-green-500/20" :
          question.difficulty === 'Medium' ? "bg-yellow-500/10 text-yellow-400 border-yellow-500/20" :
          "bg-red-500/10 text-red-400 border-red-500/20"
        )}>
          {question.difficulty}
        </span>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        {question.url && !isEditing && (
          <a
            href={question.url}
            target="_blank"
            rel="noreferrer"
            className="p-1.5 hover:bg-white/10 rounded text-gray-400 hover:text-purple-300"
            aria-label="Open question link"
          >
            <ExternalLink size={14} />
          </a>
        )}
        {isEditing ? (
          <button
            className="rounded-md bg-purple-500 px-2 py-1 text-xs font-semibold text-white"
            onClick={() => {
              const trimmed = title.trim();
              if (trimmed) {
                updateQuestion(question.id, { title: trimmed });
              }
              setIsEditing(false);
            }}
          >
            Save
          </button>
        ) : (
          <button
            className="p-1.5 hover:bg-white/10 rounded text-gray-400 hover:text-white"
            onClick={() => {
              setTitle(question.title);
              setIsEditing(true);
            }}
          >
            <Pencil size={14} />
          </button>
        )}
        <button
          className="p-1.5 hover:bg-white/10 rounded text-gray-400 hover:text-red-400"
          onClick={() => deleteQuestion(question.id)}
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
};