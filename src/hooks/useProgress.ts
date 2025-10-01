import { useState, useEffect, useCallback } from "react";
import { scheduleDays } from "@/data";
import { UserProgress } from "@/types";

const STORAGE_KEY = "dsa-progress";

export function useProgress() {
    const [completedProblems, setCompletedProblems] = useState<string[]>([]);
    const [currentDay, setCurrentDay] = useState(1);
    const [streak, setStreak] = useState(0);
    const [isLoaded, setIsLoaded] = useState(false);

    // Load progress from localStorage on mount
    useEffect(() => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) {
                const progress: UserProgress = JSON.parse(stored);
                setCompletedProblems(progress.completedProblems || []);
                setCurrentDay(progress.currentDay || 1);
                setStreak(progress.streak || 0);
            }
        } catch (error) {
            console.error("Failed to load progress:", error);
        } finally {
            setIsLoaded(true);
        }
    }, []);

    // Save progress to localStorage whenever it changes
    useEffect(() => {
        if (isLoaded) {
            const progress: UserProgress = {
                completedProblems,
                currentDay,
                streak,
                lastCompletedDate: new Date().toISOString().split('T')[0]
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
        }
    }, [completedProblems, currentDay, streak, isLoaded]);

    const toggleProblemCompletion = useCallback((problemId: string) => {
        setCompletedProblems(prev => {
            const isCompleted = prev.includes(problemId);
            if (isCompleted) {
                return prev.filter(id => id !== problemId);
            } else {
                return [...prev, problemId];
            }
        });
    }, []);

    const getWeekProgress = useCallback((weekNum: number) => {
        const weekDays = scheduleDays.filter(day => day.weekNum === weekNum);
        const totalProblemsInWeek = weekDays.reduce((total, day) => total + day.problems.length, 0);
        const completedInWeek = weekDays.reduce((total, day) =>
            total + day.problems.filter(p => completedProblems.includes(p.id)).length, 0
        );
        return totalProblemsInWeek > 0 ? Math.round((completedInWeek / totalProblemsInWeek) * 100) : 0;
    }, [completedProblems]);

    const getDayCompletion = useCallback((dayNum: number) => {
        const day = scheduleDays.find(d => d.dayNum === dayNum);
        if (!day) return "empty";

        const completedCount = day.problems.filter(p => completedProblems.includes(p.id)).length;
        if (completedCount === 0) return "empty";
        if (completedCount === day.problems.length) return "complete";
        return "partial";
    }, [completedProblems]);

    const resetProgress = useCallback(() => {
        setCompletedProblems([]);
        setCurrentDay(1);
        setStreak(0);
        localStorage.removeItem(STORAGE_KEY);
    }, []);

    const exportProgress = useCallback(() => {
        const progress: UserProgress = {
            completedProblems,
            currentDay,
            streak,
            lastCompletedDate: new Date().toISOString().split('T')[0]
        };
        return JSON.stringify(progress, null, 2);
    }, [completedProblems, currentDay, streak]);

    const importProgress = useCallback((jsonData: string) => {
        try {
            const progress: UserProgress = JSON.parse(jsonData);
            if (progress.completedProblems && Array.isArray(progress.completedProblems)) {
                setCompletedProblems(progress.completedProblems);
                setCurrentDay(progress.currentDay || 1);
                setStreak(progress.streak || 0);
                return true;
            }
        } catch (error) {
            console.error("Failed to import progress:", error);
        }
        return false;
    }, []);

    const overallProgress = completedProblems.length / scheduleDays.reduce((total, day) => total + day.problems.length, 0) * 100;

    return {
        completedProblems,
        currentDay,
        streak,
        overallProgress,
        isLoaded,
        toggleProblemCompletion,
        getWeekProgress,
        getDayCompletion,
        resetProgress,
        exportProgress,
        importProgress,
    };
}