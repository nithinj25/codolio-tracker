# Codolio DSA Tracker (Linear-Style Edition)

A high-performance, single-page DSA tracker with draggable cards, a clean dark UI, and a normalized state model that scales. Inspired by Linear/Jira workflows.

## Highlights

- Drag and drop across topics, sub-topics, and questions
- Inline edit/delete for topics, sub-topics, and questions
- Local persistence via Zustand (keeps your layout after refresh)
- LeetCode link on each question
- Tailwind v4 styling with a custom dark theme

## Architecture

### Flat State, Derived Tree
The app stores data in flat arrays and derives views at render time:

- `topics[]`
- `subTopics[]` (linked by `topicId`)
- `questions[]` (linked by `topicId` and `subTopicId`)

This makes reordering and moving items cheap and avoids deep tree mutations.

### Data Source
The initial data is loaded from `sheet.json` and normalized on startup. This mirrors a database schema and makes backend sync straightforward later.

## Features

### Topic Management
- Add, edit, delete topics
- Drag to reorder topics on the dashboard

### Sub-topic Management
- Add, edit, delete sub-topics within a topic
- Drag to reorder sub-topics

### Question Management
- Add, edit, delete questions
- Drag to reorder within a sub-topic
- Drag to move between sub-topics
- Add a platform link (opens via the external link icon)

### Progress
Progress is computed per topic from completed questions.

## Tech Stack

- React + TypeScript + Vite
- Tailwind CSS v4
- Zustand for state management
- @dnd-kit for drag and drop
- Framer Motion for transitions

## Getting Started

```bash
npm install
npm run dev
```

## Useful Notes

- Local state is persisted in `localStorage` under `codolio-sheet-storage`.
- If data looks stale, clear that key and refresh.

## Project Structure

- `src/pages/Dashboard.tsx` - topic grid and topic DnD
- `src/pages/TopicPage.tsx` - sub-topic and question DnD
- `src/store/useSheetStore.ts` - Zustand store and normalization
- `src/components/sheet/*` - sub-topic and question UI
