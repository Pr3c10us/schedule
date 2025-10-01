import { scheduleDays } from "./data";
import { Day } from "./types";

// Get all days for a specific week
export function getWeekData(weekNum: number): Day[] {
    return scheduleDays.filter(day => day.weekNum === weekNum);
}

// Get a specific day by day number
export function getDayData(dayNum: number): Day | undefined {
    return scheduleDays.find(day => day.dayNum === dayNum);
}

// Get frequency of each topic across all problems
export function getTopicFrequency(): { [topic: string]: number } {
    const topicFreq: { [topic: string]: number } = {};

    scheduleDays.forEach(day => {
        day.topics.forEach(topic => {
            topicFreq[topic] = (topicFreq[topic] || 0) + day.problems.length;
        });
    });

    return topicFreq;
}