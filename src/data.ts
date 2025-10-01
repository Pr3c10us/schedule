import scheduleData from "../schedule.json";
import { Day, Problem } from "./types";

const rawSchedule = scheduleData.schedule;

// Transform the raw schedule data into our Day format
export const scheduleDays: Day[] = rawSchedule.flatMap((week: any) =>
    week.days.map((day: any) => ({
        dayNum: day.day,
        weekNum: week.week,
        problems: day.questions.map((q: any) => ({
            id: `${q.number}`,
            number: q.number,
            title: q.name,
            url: q.url,
            difficulty: q.difficulty as "Easy" | "Medium" | "Hard"
        })),
        topics: day.topics,
        totalPoints: day.difficulty_points
    }))
);

// Calculate total problems
export const totalProblems = scheduleDays.reduce((total, day) => total + day.problems.length, 0);