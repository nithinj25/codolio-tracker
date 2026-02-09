import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import { type Topic, type SubTopic, type Question } from '../types';
import sheetData from '../../sheet.json';

const getNextOrder = (items: { order: number }[]) => {
  if (items.length === 0) {
    return 0;
  }

  return Math.max(...items.map((item) => item.order)) + 1;
};

const reorderWithinSubTopic = (questions: Question[], activeId: string, overId: string) => {
  const active = questions.find((question) => question.id === activeId);
  const over = questions.find((question) => question.id === overId);

  if (!active || !over) {
    return questions;
  }

  if (active.subTopicId !== over.subTopicId) {
    return questions;
  }

  const siblings = questions
    .filter((question) => question.subTopicId === active.subTopicId)
    .sort((a, b) => a.order - b.order);
  const fromIndex = siblings.findIndex((question) => question.id === activeId);
  const toIndex = siblings.findIndex((question) => question.id === overId);

  if (fromIndex < 0 || toIndex < 0) {
    return questions;
  }

  const reordered = [...siblings];
  const [moved] = reordered.splice(fromIndex, 1);
  reordered.splice(toIndex, 0, moved);

  const orderMap = new Map(reordered.map((question, index) => [question.id, index]));

  return questions.map((question) =>
    question.subTopicId === active.subTopicId
      ? { ...question, order: orderMap.get(question.id) ?? question.order }
      : question,
  );
};

const reorderItems = <T extends { id: string; order: number }>(items: T[], activeId: string, overId: string) => {
  const fromIndex = items.findIndex((item) => item.id === activeId);
  const toIndex = items.findIndex((item) => item.id === overId);

  if (fromIndex < 0 || toIndex < 0) {
    return items;
  }

  const reordered = [...items];
  const [moved] = reordered.splice(fromIndex, 1);
  reordered.splice(toIndex, 0, moved);

  return reordered.map((item, index) => ({ ...item, order: index }));
};

const reorderSubTopicsForTopic = (
  subTopics: SubTopic[],
  topicId: string,
  activeId: string,
  overId: string,
) => {
  const siblings = subTopics
    .filter((subTopic) => subTopic.topicId === topicId)
    .sort((a, b) => a.order - b.order);
  const reordered = reorderItems(siblings, activeId, overId);
  const orderMap = new Map(reordered.map((subTopic) => [subTopic.id, subTopic.order]));

  return subTopics.map((subTopic) =>
    subTopic.topicId === topicId
      ? { ...subTopic, order: orderMap.get(subTopic.id) ?? subTopic.order }
      : subTopic,
  );
};

const toSlug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const normalizeDifficulty = (value?: string): Question['difficulty'] => {
  if (!value) {
    return 'Medium';
  }

  const normalized = value.toLowerCase();
  if (normalized === 'basic' || normalized === 'easy') {
    return 'Easy';
  }

  if (normalized === 'hard') {
    return 'Hard';
  }

  return 'Medium';
};

const buildLeetCodeSearchUrl = (title: string) => {
  const query = encodeURIComponent(title.trim());
  return `https://leetcode.com/problemset/?search=${query}`;
};

const buildInitialState = (): Pick<SheetState, 'topics' | 'subTopics' | 'questions'> => {
  const rawQuestions = sheetData?.data?.questions ?? [];
  if (rawQuestions.length === 0) {
    return { topics: [], subTopics: [], questions: [] };
  }

  const topics: Topic[] = [];
  const subTopics: SubTopic[] = [];
  const questions: Question[] = [];
  const topicIdMap = new Map<string, string>();
  const subTopicIdMap = new Map<string, string>();
  const subTopicOrderMap = new Map<string, number>();

  rawQuestions.forEach((entry: any) => {
    const topicTitle = (entry.topic ?? 'General').trim();
    const subTopicTitle = (entry.subTopic ?? 'General').trim();

    let topicId = topicIdMap.get(topicTitle);
    if (!topicId) {
      topicId = toSlug(topicTitle) || uuidv4();
      topicIdMap.set(topicTitle, topicId);
      topics.push({
        id: topicId,
        title: topicTitle,
        description: undefined,
        order: topics.length,
      });
    }

    const subTopicKey = `${topicId}::${subTopicTitle}`;
    let subTopicId = subTopicIdMap.get(subTopicKey);
    if (!subTopicId) {
      subTopicId = `${topicId}-${toSlug(subTopicTitle) || uuidv4()}`;
      subTopicIdMap.set(subTopicKey, subTopicId);
      subTopics.push({
        id: subTopicId,
        title: subTopicTitle,
        topicId,
        order: subTopics.filter((item) => item.topicId === topicId).length,
      });
    }

    const orderKey = `${topicId}::${subTopicId}`;
    const nextOrder = subTopicOrderMap.get(orderKey) ?? 0;
    subTopicOrderMap.set(orderKey, nextOrder + 1);

    const questionTitle = entry?.questionId?.name ?? entry?.title ?? 'Untitled Question';
    const questionUrl = buildLeetCodeSearchUrl(questionTitle);

    questions.push({
      id: entry?._id ?? uuidv4(),
      title: questionTitle,
      url: questionUrl,
      difficulty: normalizeDifficulty(entry?.questionId?.difficulty),
      isCompleted: Boolean(entry?.isSolved),
      topicId,
      subTopicId,
      order: nextOrder,
    });
  });

  return { topics, subTopics, questions };
};

interface SheetState {
  topics: Topic[];
  subTopics: SubTopic[];
  questions: Question[];
  
  // Actions
  addTopic: (title: string, description?: string) => void;
  updateTopic: (id: string, updates: { title?: string; description?: string }) => void;
  deleteTopic: (id: string) => void;
  reorderTopics: (activeId: string, overId: string) => void;
  addSubTopic: (topicId: string, title: string) => void;
  updateSubTopic: (id: string, title: string) => void;
  deleteSubTopic: (id: string) => void;
  reorderSubTopics: (topicId: string, activeId: string, overId: string) => void;
  addQuestion: (topicId: string, subTopicId: string, title: string, url?: string) => void;
  updateQuestion: (id: string, updates: { title?: string; difficulty?: Question['difficulty']; url?: string }) => void;
  toggleQuestion: (id: string) => void;
  deleteQuestion: (id: string) => void;
  reorderQuestions: (activeId: string, overId: string) => void;
  moveQuestionToSubTopic: (questionId: string, newSubTopicId: string) => void;
}

export const useSheetStore = create<SheetState>()(
  persist(
    (set) => ({
      ...buildInitialState(),

      // ACTIONS
      addTopic: (title, description) => set((state) => ({
        topics: [...state.topics, { 
          id: title.toLowerCase().replace(/\s+/g, '-'), 
          title, 
          description, 
          order: state.topics.length 
        }]
      })),
      updateTopic: (id, updates) => set((state) => ({
        topics: state.topics.map((topic) =>
          topic.id === id ? { ...topic, ...updates } : topic,
        ),
      })),
      deleteTopic: (id) => set((state) => ({
        topics: state.topics.filter((topic) => topic.id !== id),
        subTopics: state.subTopics.filter((subTopic) => subTopic.topicId !== id),
        questions: state.questions.filter((question) => question.topicId !== id),
      })),
      reorderTopics: (activeId, overId) => set((state) => ({
        topics: reorderItems(
          [...state.topics].sort((a, b) => a.order - b.order),
          activeId,
          overId,
        ),
      })),

      addSubTopic: (topicId, title) => set((state) => ({
        subTopics: [...state.subTopics, { 
          id: uuidv4(), 
          title, 
          topicId, 
          order: getNextOrder(state.subTopics.filter((subTopic) => subTopic.topicId === topicId)) 
        }]
      })),
      updateSubTopic: (id, title) => set((state) => ({
        subTopics: state.subTopics.map((subTopic) =>
          subTopic.id === id ? { ...subTopic, title } : subTopic,
        ),
      })),
      deleteSubTopic: (id) => set((state) => ({
        subTopics: state.subTopics.filter((subTopic) => subTopic.id !== id),
        questions: state.questions.filter((question) => question.subTopicId !== id),
      })),
      reorderSubTopics: (topicId, activeId, overId) => set((state) => ({
        subTopics: reorderSubTopicsForTopic(state.subTopics, topicId, activeId, overId),
      })),

      addQuestion: (topicId, subTopicId, title, url) => set((state) => ({
        questions: [...state.questions, {
          id: uuidv4(),
          title,
          url: url?.trim() || undefined,
          difficulty: 'Medium',
          isCompleted: false,
          topicId,
          subTopicId,
          order: getNextOrder(state.questions.filter((question) => question.subTopicId === subTopicId))
        }]
      })),
      updateQuestion: (id, updates) => set((state) => ({
        questions: state.questions.map((question) =>
          question.id === id ? { ...question, ...updates } : question,
        ),
      })),

      toggleQuestion: (id) => set((state) => ({
        questions: state.questions.map(q => 
          q.id === id ? { ...q, isCompleted: !q.isCompleted } : q
        )
      })),
      
      deleteQuestion: (id) => set((state) => ({
        questions: state.questions.filter(q => q.id !== id)
      })),

      moveQuestionToSubTopic: (questionId, newSubTopicId) => set((state) => {
        const targetSubTopic = state.subTopics.find((subTopic) => subTopic.id === newSubTopicId);

        if (!targetSubTopic) {
          return state;
        }

        const nextOrder = getNextOrder(
          state.questions.filter((question) => question.subTopicId === newSubTopicId),
        );

        return {
          questions: state.questions.map((question) =>
            question.id === questionId
              ? {
                  ...question,
                  subTopicId: newSubTopicId,
                  topicId: targetSubTopic.topicId,
                  order: nextOrder,
                }
              : question,
          ),
        };
      }),

      reorderQuestions: (activeId, overId) => set((state) => ({
        questions: reorderWithinSubTopic(state.questions, activeId, overId)
      })),
    }),
    { name: 'codolio-sheet-storage' }
  )
);