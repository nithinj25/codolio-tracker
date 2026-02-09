export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface Question {
    id: string;
    title: string;
    url?: string;
    difficulty: Difficulty;
    isCompleted: boolean;
    topicId: string;
    subTopicId: string;
    order: number;
}

export interface SubTopic {
    id: string;
    title: string;
    topicId: string;
    order: number; 
}

export interface Topic {
    id: string;
    title: string;
    description?: string;
    order: number;
}

