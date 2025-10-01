export interface Problem {
    id: string;
    number: number;
    title: string;
    url: string;
    difficulty: "Easy" | "Medium" | "Hard";
}

export interface Day {
    dayNum: number;
    weekNum: number;
    problems: Problem[];
    topics: string[];
    totalPoints: number;
}

export interface UserProgress {
    completedProblems: string[];
    currentDay: number;
    streak: number;
    lastCompletedDate?: string;
}

export interface WeekData {
    week: number;
    title: string;
    days: Day[];
}