import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import clsx from 'clsx';
import { GripVertical, Pencil, Plus, Trash2 } from 'lucide-react';
import type { Question, SubTopic } from '../../types';
import { useSheetStore } from '../../store/useSheetStore';
import { QuestionItem } from './QuestionItem';

interface Props {
	subTopic: SubTopic;
	questions: Question[];
}

export const SubTopicContainer = ({ subTopic, questions }: Props) => {
	const { addQuestion, updateSubTopic, deleteSubTopic } = useSheetStore();
	const [isEditing, setIsEditing] = useState(false);
	const [title, setTitle] = useState(subTopic.title);
	const [isAddingQuestion, setIsAddingQuestion] = useState(false);
	const [questionTitle, setQuestionTitle] = useState('');
	const [questionUrl, setQuestionUrl] = useState('');

	const {
		setNodeRef: setDropRef,
		isOver,
	} = useDroppable({
		id: `subtopic-drop-${subTopic.id}`,
		data: { type: 'SubTopicDrop', subTopicId: subTopic.id },
	});

	const {
		attributes,
		listeners,
		setNodeRef: setSortableRef,
		transform,
		transition,
		isDragging,
	} = useSortable({
		id: subTopic.id,
		data: { type: 'SubTopic', topicId: subTopic.topicId },
		transition: {
			duration: 280,
			easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)',
		},
	});

	const style = {
		transform: CSS.Transform.toString(transform),
		transition,
	};

	const sortedQuestions = [...questions].sort((a, b) => a.order - b.order);

	return (
		<section
			ref={setSortableRef}
			style={style}
			className={clsx(
				"group rounded-xl border border-white/5 bg-[#141416] p-4 transition-all duration-200 will-change-transform",
				isDragging && "border-dashed border-purple-500/60 bg-white/5 opacity-40 shadow-[0_20px_50px_rgba(0,0,0,0.55)]",
			)}
		>
			<div className="mb-3 flex items-center justify-between gap-2">
				<div className="flex items-center gap-2 opacity-0 transition-opacity group-hover:opacity-100">
					<button
						{...attributes}
						{...listeners}
						className="rounded-md border border-white/10 bg-white/5 p-1 text-gray-400 hover:text-white"
						aria-label="Drag subtopic"
					>
						<GripVertical size={14} />
					</button>
					{isEditing ? (
						<input
							value={title}
							onChange={(event) => setTitle(event.target.value)}
							className="w-48 rounded-md border border-white/10 bg-black/40 px-2 py-1 text-xs text-white focus:border-purple-500 focus:outline-none"
						/>
					) : (
						<h2 className="text-sm font-semibold text-white">{subTopic.title}</h2>
					)}
					<span className="text-xs text-gray-400">{questions.length} questions</span>
				</div>
				<div className="flex items-center gap-2">
					{isEditing ? (
						<button
							onClick={() => {
								const trimmed = title.trim();
								if (trimmed) {
									updateSubTopic(subTopic.id, trimmed);
								}
								setIsEditing(false);
							}}
							className="rounded-md bg-purple-500 px-2 py-1 text-xs font-semibold text-white"
						>
							Save
						</button>
					) : (
						<button
							onClick={() => {
								setTitle(subTopic.title);
								setIsEditing(true);
							}}
							className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-xs text-gray-300 hover:text-white"
						>
							<Pencil size={12} className="inline-block" /> Edit
						</button>
					)}
					<button
						onClick={() => deleteSubTopic(subTopic.id)}
						className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-xs text-red-300 hover:text-red-200"
					>
						<Trash2 size={12} className="inline-block" /> Delete
					</button>
				</div>
			</div>
			<div
				ref={setDropRef}
				className={clsx(
					"min-h-[64px] rounded-lg border border-dashed p-2 transition-colors duration-200",
					isOver ? "border-purple-500/70 bg-purple-500/10" : "border-white/10",
				)}
			>
				<SortableContext items={sortedQuestions.map((question) => question.id)} strategy={verticalListSortingStrategy}>
					{sortedQuestions.map((question) => (
						<QuestionItem key={question.id} question={question} />
					))}
				</SortableContext>
				{sortedQuestions.length === 0 && (
					<p className="text-xs text-gray-500">Drop questions here</p>
				)}
				<div className="mt-3 flex items-center gap-2">
					{isAddingQuestion ? (
						<>
							<input
								value={questionTitle}
								onChange={(event) => setQuestionTitle(event.target.value)}
								className="flex-1 rounded-md border border-white/10 bg-black/40 px-2 py-1 text-xs text-white focus:border-purple-500 focus:outline-none"
								placeholder="New question"
							/>
							<input
								value={questionUrl}
								onChange={(event) => setQuestionUrl(event.target.value)}
								className="flex-1 rounded-md border border-white/10 bg-black/40 px-2 py-1 text-xs text-white focus:border-purple-500 focus:outline-none"
								placeholder="Platform link"
							/>
							<button
								onClick={() => {
									const trimmed = questionTitle.trim();
									if (trimmed) {
										addQuestion(subTopic.topicId, subTopic.id, trimmed, questionUrl.trim() || undefined);
									}
									setQuestionTitle('');
									setQuestionUrl('');
									setIsAddingQuestion(false);
								}}
								className="rounded-md bg-purple-500 px-2 py-1 text-xs font-semibold text-white"
							>
								Add
							</button>
						</>
					) : (
						<button
							onClick={() => setIsAddingQuestion(true)}
							className="flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-1 text-xs text-gray-300 hover:text-white"
						>
							<Plus size={12} /> Add question
						</button>
					)}
				</div>
			</div>
		</section>
	);
};
