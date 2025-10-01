"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import Confetti from "react-confetti";
import { format } from "date-fns";
import {
    ExternalLink,
    ChevronLeft,
    ChevronRight,
    Flame,
    TrendingUp,
    Target,
    Award,
    Calendar,
    Settings,
    Smartphone,
    Palette,
    BookOpen,
    Database,
    Download,
    Upload,
    RotateCcw,
    Bell,
    Moon,
    Sun,
    Monitor,
    Zap,
    Trophy,
    Star,
    CheckCircle,
    X,
    Menu,
    Plus,
} from "lucide-react";
import {
    LineChart,
    BarChart,
    Line,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from "recharts";
import { totalProblems, scheduleDays } from "@/data";
import { getWeekData, getDayData, getTopicFrequency } from "@/utils";
import { Day, Problem } from "@/types";
import { useProgress } from "@/hooks/useProgress";

export default function Home() {
    const {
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
    } = useProgress();

    const [selectedDay, setSelectedDay] = useState<Day | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [topicFilter, setTopicFilter] = useState<string | null>(null);
    const [topicDialogOpen, setTopicDialogOpen] = useState(false);

    // Settings state
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [theme, setTheme] = useState<"light" | "dark" | "system">("system");
    const [compactView, setCompactView] = useState(false);
    const [showDifficultyPoints, setShowDifficultyPoints] = useState(true);
    const [customStartDate, setCustomStartDate] = useState<string>("");
    const [autoAdvance, setAutoAdvance] = useState(false);
    const [reminderTime, setReminderTime] = useState<string>("09:00");

    // Mobile state
    const [isMobile, setIsMobile] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [showConfetti, setShowConfetti] = useState(false);

    // Onboarding state
    const [showOnboarding, setShowOnboarding] = useState(false);
    const [onboardingStep, setOnboardingStep] = useState(0);
    const [onboardingCompleted, setOnboardingCompleted] = useState(false);

    // Performance state
    const [visibleWeeks, setVisibleWeeks] = useState<Set<number>>(
        new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
    );

    const handleDayClick = (day: Day) => {
        setSelectedDay(day);
        setDialogOpen(true);
    };

    const getDayStatus = (day: Day) => {
        const status = getDayCompletion(day.dayNum);
        switch (status) {
            case "empty":
                return "not-started";
            case "partial":
                return "in-progress";
            case "complete":
                return "completed";
            default:
                return "not-started";
        }
    };

    useEffect(() => {
        // Auto-scroll to current week
        const currentWeek = Math.ceil(currentDay / 7);
        const weekElement = document.getElementById(`week-${currentWeek}`);
        if (weekElement) {
            weekElement.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }, [currentDay]);

    // Mobile detection
    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
        };
        checkMobile();
        window.addEventListener("resize", checkMobile);
        return () => window.removeEventListener("resize", checkMobile);
    }, []);

    // Onboarding check
    useEffect(() => {
        const onboardingDone = localStorage.getItem("onboarding-completed");
        if (!onboardingDone && completedProblems.length === 0) {
            setShowOnboarding(true);
        }
        setOnboardingCompleted(!!onboardingDone);
    }, [completedProblems.length]);

    // Load settings from localStorage
    useEffect(() => {
        const savedTheme = localStorage.getItem("theme") as
            | "light"
            | "dark"
            | "system";
        const savedCompactView =
            localStorage.getItem("compact-view") === "true";
        const savedShowDifficultyPoints =
            localStorage.getItem("show-difficulty-points") !== "false";
        const savedCustomStartDate =
            localStorage.getItem("custom-start-date") || "";
        const savedAutoAdvance =
            localStorage.getItem("auto-advance") === "true";
        const savedReminderTime =
            localStorage.getItem("reminder-time") || "09:00";

        if (savedTheme) setTheme(savedTheme);
        setCompactView(savedCompactView);
        setShowDifficultyPoints(savedShowDifficultyPoints);
        setCustomStartDate(savedCustomStartDate);
        setAutoAdvance(savedAutoAdvance);
        setReminderTime(savedReminderTime);
    }, []);

    // Lazy load weeks
    useEffect(() => {
        const observerOptions = {
            root: null,
            rootMargin: "100px",
            threshold: 0.1,
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const weekNum = parseInt(entry.target.id.split("-")[1]);
                    setVisibleWeeks((prev) => new Set([...prev, weekNum]));
                }
            });
        }, observerOptions);

        // Observe all week elements
        for (let i = 1; i <= 12; i++) {
            const element = document.getElementById(`week-${i}`);
            if (element) observer.observe(element);
        }

        return () => observer.disconnect();
    }, []);

    const getDifficultyColor = (difficulty: string) => {
        switch (difficulty) {
            case "Easy":
                return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
            case "Medium":
                return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300";
            case "Hard":
                return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
            default:
                return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
        }
    };

    // Statistics helper functions
    const getDifficultyBreakdown = () => {
        const breakdown = { Easy: 0, Medium: 0, Hard: 0 };
        scheduleDays.forEach((day) => {
            day.problems.forEach((problem) => {
                if (completedProblems.includes(problem.id)) {
                    breakdown[problem.difficulty as keyof typeof breakdown]++;
                }
            });
        });
        return breakdown;
    };

    const getCumulativeProgressData = () => {
        const data = [];
        let cumulative = 0;
        for (let week = 1; week <= 12; week++) {
            const weekDays = getWeekData(week);
            const weekCompleted = weekDays.reduce(
                (acc, day) =>
                    acc +
                    day.problems.filter((p) => completedProblems.includes(p.id))
                        .length,
                0
            );
            cumulative += weekCompleted;
            data.push({
                week: `Week ${week}`,
                completed: cumulative,
                target: Math.round((week / 12) * totalProblems),
            });
        }
        return data;
    };

    const getWeeklyDifficultyData = () => {
        const data = [];
        for (let week = 1; week <= 12; week++) {
            const weekDays = getWeekData(week);
            const difficultyCount = { Easy: 0, Medium: 0, Hard: 0 };

            weekDays.forEach((day) => {
                day.problems.forEach((problem) => {
                    if (completedProblems.includes(problem.id)) {
                        difficultyCount[
                            problem.difficulty as keyof typeof difficultyCount
                        ]++;
                    }
                });
            });

            data.push({
                week: `W${week}`,
                Easy: difficultyCount.Easy,
                Medium: difficultyCount.Medium,
                Hard: difficultyCount.Hard,
            });
        }
        return data;
    };

    const getTopicProgress = () => {
        const topicFreq = getTopicFrequency();
        const topicProgress: {
            [topic: string]: {
                completed: number;
                total: number;
                percentage: number;
            };
        } = {};

        Object.keys(topicFreq).forEach((topic) => {
            let completed = 0;
            let total = 0;

            scheduleDays.forEach((day) => {
                if (day.topics.includes(topic)) {
                    day.problems.forEach((problem) => {
                        total++;
                        if (completedProblems.includes(problem.id)) {
                            completed++;
                        }
                    });
                }
            });

            topicProgress[topic] = {
                completed,
                total,
                percentage:
                    total > 0 ? Math.round((completed / total) * 100) : 0,
            };
        });

        return topicProgress;
    };

    const getFilteredProblemsByTopic = (topic: string) => {
        const problems: Problem[] = [];
        scheduleDays.forEach((day) => {
            if (day.topics.includes(topic)) {
                day.problems.forEach((problem) => {
                    problems.push(problem);
                });
            }
        });
        return problems;
    };

    const getAchievements = () => {
        const completed = completedProblems.length;
        const achievements = [];

        if (completed >= 25)
            achievements.push({
                name: "Getting Started",
                icon: "🌟",
                description: "Completed 25 problems",
            });
        if (completed >= 50)
            achievements.push({
                name: "Halfway There",
                icon: "🎯",
                description: "Completed 50 problems",
            });
        if (completed >= 100)
            achievements.push({
                name: "Century Club",
                icon: "💯",
                description: "Completed 100 problems",
            });
        if (completed >= 150)
            achievements.push({
                name: "Advanced Learner",
                icon: "🚀",
                description: "Completed 150 problems",
            });
        if (completed >= 200)
            achievements.push({
                name: "Master Coder",
                icon: "👑",
                description: "Completed 200 problems",
            });
        if (streak >= 7)
            achievements.push({
                name: "Week Warrior",
                icon: "🔥",
                description: "7-day streak",
            });
        if (streak >= 30)
            achievements.push({
                name: "Monthly Master",
                icon: "🌙",
                description: "30-day streak",
            });

        return achievements;
    };

    const handleTopicClick = (topic: string) => {
        setTopicFilter(topic);
        setTopicDialogOpen(true);
    };

    // Settings handlers
    const handleThemeChange = (newTheme: "light" | "dark" | "system") => {
        setTheme(newTheme);
        localStorage.setItem("theme", newTheme);
        toast.success(`Theme set to ${newTheme}`);
    };

    const handleCompactViewChange = (checked: boolean) => {
        setCompactView(checked);
        localStorage.setItem("compact-view", checked.toString());
        toast.success(
            checked ? "Compact view enabled" : "Compact view disabled"
        );
    };

    const handleShowDifficultyPointsChange = (checked: boolean) => {
        setShowDifficultyPoints(checked);
        localStorage.setItem("show-difficulty-points", checked.toString());
        toast.success(
            checked ? "Difficulty points shown" : "Difficulty points hidden"
        );
    };

    const handleCustomStartDateChange = (date: string) => {
        setCustomStartDate(date);
        localStorage.setItem("custom-start-date", date);
        toast.success("Start date updated");
    };

    const handleAutoAdvanceChange = (checked: boolean) => {
        setAutoAdvance(checked);
        localStorage.setItem("auto-advance", checked.toString());
        toast.success(
            checked ? "Auto-advance enabled" : "Auto-advance disabled"
        );
    };

    const handleReminderTimeChange = (time: string) => {
        setReminderTime(time);
        localStorage.setItem("reminder-time", time);
        toast.success("Reminder time updated");
    };

    // Enhanced toggle with confetti
    const enhancedToggleProblemCompletion = useCallback(
        (problemId: string) => {
            const wasCompleted = completedProblems.includes(problemId);
            toggleProblemCompletion(problemId);

            if (!wasCompleted) {
                // Check for milestones
                const newCompletedCount = completedProblems.length + 1;
                if (
                    newCompletedCount === 25 ||
                    newCompletedCount === 50 ||
                    newCompletedCount === 100 ||
                    newCompletedCount === 200
                ) {
                    setShowConfetti(true);
                    setTimeout(() => setShowConfetti(false), 5000);
                    toast.success(
                        `🎉 Milestone reached: ${newCompletedCount} problems completed!`
                    );
                } else {
                    toast.success("Problem marked as completed!");
                }
            } else {
                toast.info("Problem marked as incomplete");
            }
        },
        [completedProblems, toggleProblemCompletion]
    );

    // Onboarding handlers
    const handleOnboardingComplete = () => {
        setShowOnboarding(false);
        setOnboardingCompleted(true);
        localStorage.setItem("onboarding-completed", "true");
        toast.success("Welcome to your DSA learning journey!");
    };

    const handleOnboardingNext = () => {
        if (onboardingStep < 2) {
            setOnboardingStep(onboardingStep + 1);
        } else {
            handleOnboardingComplete();
        }
    };

    const handleOnboardingSkip = () => {
        handleOnboardingComplete();
    };

    // Mobile handlers
    const handleSwipeDay = (direction: "prev" | "next") => {
        if (!selectedDay) return;

        const newDayNum =
            direction === "prev"
                ? selectedDay.dayNum - 1
                : selectedDay.dayNum + 1;

        if (newDayNum >= 1 && newDayNum <= 84) {
            const newDay = getDayData(newDayNum);
            if (newDay) {
                setSelectedDay(newDay);
            }
        }
    };

    // Storage usage calculation
    const getStorageUsage = () => {
        const data = localStorage.getItem("dsa-progress");
        if (!data) return "0 KB";

        const bytes = new Blob([data]).size;
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    if (!isLoaded) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Loading progress...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <header className="border-b">
                <div className="container mx-auto px-4 py-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold">
                                DSA Learning Platform
                            </h1>
                            <p className="text-muted-foreground">
                                3-Month LeetCode Study Plan
                            </p>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm text-muted-foreground">
                                    Current Day
                                </p>
                                <p className="font-semibold">{currentDay}/84</p>
                            </div>
                            <div className="text-right hidden sm:block">
                                <p className="text-sm text-muted-foreground">
                                    Overall Progress
                                </p>
                                <p className="font-semibold">
                                    {completedProblems.length}/{totalProblems}
                                </p>
                            </div>
                            <div className="text-right hidden sm:block">
                                <p className="text-sm text-muted-foreground">
                                    Current Streak
                                </p>
                                <p className="font-semibold">{streak} days</p>
                            </div>
                            <Progress
                                value={overallProgress}
                                className="w-32 hidden sm:block"
                            />
                            {/* Settings Dialog */}
                            <Dialog
                                open={settingsOpen}
                                onOpenChange={setSettingsOpen}
                            >
                                <DialogTrigger asChild>
                                    <Button variant="outline" size="icon">
                                        <Settings className="w-4 h-4" />
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                                    <DialogHeader>
                                        <DialogTitle className="flex items-center gap-2">
                                            <Settings className="w-5 h-5" />
                                            Settings
                                        </DialogTitle>
                                    </DialogHeader>
                                    <div className="space-y-6">
                                        {/* Display Preferences */}
                                        <div>
                                            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                                <Palette className="w-5 h-5" />
                                                Display Preferences
                                            </h3>
                                            <div className="space-y-4">
                                                <div className="flex items-center justify-between">
                                                    <Label
                                                        htmlFor="theme"
                                                        className="flex items-center gap-2"
                                                    >
                                                        <Monitor className="w-4 h-4" />
                                                        Theme
                                                    </Label>
                                                    <Select
                                                        value={theme}
                                                        onValueChange={
                                                            handleThemeChange
                                                        }
                                                    >
                                                        <SelectTrigger className="w-32">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="light">
                                                                <div className="flex items-center gap-2">
                                                                    <Sun className="w-4 h-4" />
                                                                    Light
                                                                </div>
                                                            </SelectItem>
                                                            <SelectItem value="dark">
                                                                <div className="flex items-center gap-2">
                                                                    <Moon className="w-4 h-4" />
                                                                    Dark
                                                                </div>
                                                            </SelectItem>
                                                            <SelectItem value="system">
                                                                <div className="flex items-center gap-2">
                                                                    <Monitor className="w-4 h-4" />
                                                                    System
                                                                </div>
                                                            </SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="flex items-center justify-between">
                                                    <Label
                                                        htmlFor="compact-view"
                                                        className="flex items-center gap-2"
                                                    >
                                                        <Smartphone className="w-4 h-4" />
                                                        Compact View
                                                    </Label>
                                                    <Switch
                                                        id="compact-view"
                                                        checked={compactView}
                                                        onCheckedChange={
                                                            handleCompactViewChange
                                                        }
                                                    />
                                                </div>
                                                <div className="flex items-center justify-between">
                                                    <Label
                                                        htmlFor="difficulty-points"
                                                        className="flex items-center gap-2"
                                                    >
                                                        <Target className="w-4 h-4" />
                                                        Show Difficulty Points
                                                    </Label>
                                                    <Switch
                                                        id="difficulty-points"
                                                        checked={
                                                            showDifficultyPoints
                                                        }
                                                        onCheckedChange={
                                                            handleShowDifficultyPointsChange
                                                        }
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <Separator />

                                        {/* Study Settings */}
                                        <div>
                                            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                                <BookOpen className="w-5 h-5" />
                                                Study Settings
                                            </h3>
                                            <div className="space-y-4">
                                                <div className="flex items-center justify-between">
                                                    <Label
                                                        htmlFor="start-date"
                                                        className="flex items-center gap-2"
                                                    >
                                                        <Calendar className="w-4 h-4" />
                                                        Custom Start Date
                                                    </Label>
                                                    <input
                                                        type="date"
                                                        id="start-date"
                                                        value={customStartDate}
                                                        onChange={(e) =>
                                                            handleCustomStartDateChange(
                                                                e.target.value
                                                            )
                                                        }
                                                        className="px-3 py-2 border rounded-md text-sm"
                                                    />
                                                </div>
                                                <div className="flex items-center justify-between">
                                                    <Label
                                                        htmlFor="auto-advance"
                                                        className="flex items-center gap-2"
                                                    >
                                                        <Zap className="w-4 h-4" />
                                                        Auto-advance to Next Day
                                                    </Label>
                                                    <Switch
                                                        id="auto-advance"
                                                        checked={autoAdvance}
                                                        onCheckedChange={
                                                            handleAutoAdvanceChange
                                                        }
                                                    />
                                                </div>
                                                <div className="flex items-center justify-between">
                                                    <Label
                                                        htmlFor="reminder-time"
                                                        className="flex items-center gap-2"
                                                    >
                                                        <Bell className="w-4 h-4" />
                                                        Daily Reminder Time
                                                    </Label>
                                                    <input
                                                        type="time"
                                                        id="reminder-time"
                                                        value={reminderTime}
                                                        onChange={(e) =>
                                                            handleReminderTimeChange(
                                                                e.target.value
                                                            )
                                                        }
                                                        className="px-3 py-2 border rounded-md text-sm"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <Separator />

                                        {/* Data Management */}
                                        <div>
                                            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                                <Database className="w-5 h-5" />
                                                Data Management
                                            </h3>
                                            <div className="space-y-4">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-sm">
                                                        Storage Usage
                                                    </span>
                                                    <Badge variant="outline">
                                                        {getStorageUsage()}
                                                    </Badge>
                                                </div>
                                                <div className="grid grid-cols-2 gap-2">
                                                    <Button
                                                        variant="outline"
                                                        onClick={() => {
                                                            const data =
                                                                exportProgress();
                                                            const blob =
                                                                new Blob(
                                                                    [data],
                                                                    {
                                                                        type: "application/json",
                                                                    }
                                                                );
                                                            const url =
                                                                URL.createObjectURL(
                                                                    blob
                                                                );
                                                            const a =
                                                                document.createElement(
                                                                    "a"
                                                                );
                                                            a.href = url;
                                                            a.download = `dsa-progress-${format(
                                                                new Date(),
                                                                "yyyy-MM-dd"
                                                            )}.json`;
                                                            a.click();
                                                            URL.revokeObjectURL(
                                                                url
                                                            );
                                                            toast.success(
                                                                "Progress exported successfully!"
                                                            );
                                                        }}
                                                        className="flex items-center gap-2"
                                                    >
                                                        <Download className="w-4 h-4" />
                                                        Export
                                                    </Button>
                                                    <label className="flex">
                                                        <input
                                                            type="file"
                                                            accept=".json"
                                                            className="hidden"
                                                            onChange={(e) => {
                                                                const file =
                                                                    e.target
                                                                        .files?.[0];
                                                                if (file) {
                                                                    const reader =
                                                                        new FileReader();
                                                                    reader.onload =
                                                                        (
                                                                            event
                                                                        ) => {
                                                                            const content =
                                                                                event
                                                                                    .target
                                                                                    ?.result as string;
                                                                            if (
                                                                                content &&
                                                                                importProgress(
                                                                                    content
                                                                                )
                                                                            ) {
                                                                                toast.success(
                                                                                    "Progress imported successfully!"
                                                                                );
                                                                            } else {
                                                                                toast.error(
                                                                                    "Failed to import progress. Please check the file format."
                                                                                );
                                                                            }
                                                                        };
                                                                    reader.readAsText(
                                                                        file
                                                                    );
                                                                }
                                                            }}
                                                        />
                                                        <Button
                                                            variant="outline"
                                                            className="flex items-center gap-2 w-full"
                                                            asChild
                                                        >
                                                            <span>
                                                                <Upload className="w-4 h-4" />
                                                                Import
                                                            </span>
                                                        </Button>
                                                    </label>
                                                </div>
                                                <Dialog>
                                                    <DialogTrigger asChild>
                                                        <Button
                                                            variant="destructive"
                                                            className="w-full flex items-center gap-2"
                                                        >
                                                            <RotateCcw className="w-4 h-4" />
                                                            Reset All Progress
                                                        </Button>
                                                    </DialogTrigger>
                                                    <DialogContent>
                                                        <DialogHeader>
                                                            <DialogTitle>
                                                                Reset All
                                                                Progress
                                                            </DialogTitle>
                                                        </DialogHeader>
                                                        <p className="text-muted-foreground">
                                                            This will
                                                            permanently delete
                                                            all your progress
                                                            data. This action
                                                            cannot be undone.
                                                        </p>
                                                        <div className="flex gap-2 justify-end">
                                                            <Button variant="outline">
                                                                Cancel
                                                            </Button>
                                                            <Button
                                                                variant="destructive"
                                                                onClick={() => {
                                                                    resetProgress();
                                                                    toast.success(
                                                                        "All progress has been reset."
                                                                    );
                                                                }}
                                                            >
                                                                Reset
                                                            </Button>
                                                        </div>
                                                    </DialogContent>
                                                </Dialog>
                                            </div>
                                        </div>
                                    </div>
                                </DialogContent>
                            </Dialog>

                            {/* Mobile Menu */}
                            {isMobile && (
                                <Sheet
                                    open={mobileMenuOpen}
                                    onOpenChange={setMobileMenuOpen}
                                >
                                    <SheetTrigger asChild>
                                        <Button variant="outline" size="icon">
                                            <Menu className="w-4 h-4" />
                                        </Button>
                                    </SheetTrigger>
                                    <SheetContent side="right">
                                        <SheetHeader>
                                            <SheetTitle>Quick Stats</SheetTitle>
                                            <SheetDescription>
                                                Your learning progress at a
                                                glance
                                            </SheetDescription>
                                        </SheetHeader>
                                        <div className="space-y-4 mt-6">
                                            <div className="flex justify-between">
                                                <span>Current Day</span>
                                                <span className="font-semibold">
                                                    {currentDay}/84
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span>Completed</span>
                                                <span className="font-semibold">
                                                    {completedProblems.length}/
                                                    {totalProblems}
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span>Current Streak</span>
                                                <span className="font-semibold">
                                                    {streak} days
                                                </span>
                                            </div>
                                            <Progress
                                                value={overallProgress}
                                                className="w-full"
                                            />
                                            <Button
                                                className="w-full"
                                                onClick={() => {
                                                    setMobileMenuOpen(false);
                                                    setSettingsOpen(true);
                                                }}
                                            >
                                                <Settings className="w-4 h-4 mr-2" />
                                                Settings
                                            </Button>
                                        </div>
                                    </SheetContent>
                                </Sheet>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="container mx-auto px-4 py-8">
                <Tabs defaultValue="schedule" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="schedule">Schedule</TabsTrigger>
                        <TabsTrigger value="statistics">Statistics</TabsTrigger>
                        <TabsTrigger value="settings">Settings</TabsTrigger>
                    </TabsList>
                    <TabsContent value="schedule" className="mt-6">
                        <ScrollArea className="h-[600px]">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {Array.from(
                                    { length: 12 },
                                    (_, i) => i + 1
                                ).map((weekNum) => {
                                    const weekDays = getWeekData(weekNum);
                                    const isVisible = visibleWeeks.has(weekNum);

                                    return (
                                        <Card
                                            key={weekNum}
                                            id={`week-${weekNum}`}
                                            className="p-4"
                                        >
                                            <CardHeader className="pb-3">
                                                <CardTitle className="text-lg">
                                                    Week {weekNum}
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent>
                                                {isVisible ? (
                                                    <div className="grid grid-cols-7 gap-2">
                                                        {weekDays.map((day) => {
                                                            const status =
                                                                getDayStatus(
                                                                    day
                                                                );
                                                            return (
                                                                <button
                                                                    key={
                                                                        day.dayNum
                                                                    }
                                                                    onClick={() =>
                                                                        handleDayClick(
                                                                            day
                                                                        )
                                                                    }
                                                                    className={`
                                                                        p-3 rounded-lg border text-center transition-all hover:scale-105 hover:shadow-md
                                                                        ${
                                                                            status ===
                                                                            "completed"
                                                                                ? "bg-green-50 border-green-200 hover:bg-green-100 dark:bg-green-950 dark:border-green-800 dark:hover:bg-green-900"
                                                                                : ""
                                                                        }
                                                                        ${
                                                                            status ===
                                                                            "in-progress"
                                                                                ? "bg-blue-50 border-blue-200 hover:bg-blue-100 dark:bg-blue-950 dark:border-blue-800 dark:hover:bg-blue-900"
                                                                                : ""
                                                                        }
                                                                        ${
                                                                            status ===
                                                                            "not-started"
                                                                                ? "bg-gray-50 border-gray-200 hover:bg-gray-100 dark:bg-gray-950 dark:border-gray-800 dark:hover:bg-gray-900"
                                                                                : ""
                                                                        }
                                                                        ${
                                                                            compactView
                                                                                ? "p-2 text-xs"
                                                                                : "p-3"
                                                                        }
                                                                    `}
                                                                >
                                                                    <div
                                                                        className={`font-medium ${
                                                                            compactView
                                                                                ? "text-xs"
                                                                                : "text-sm"
                                                                        }`}
                                                                    >
                                                                        {
                                                                            day.dayNum
                                                                        }
                                                                    </div>
                                                                    {showDifficultyPoints && (
                                                                        <div
                                                                            className={`text-xs text-muted-foreground ${
                                                                                compactView
                                                                                    ? "text-xs"
                                                                                    : ""
                                                                            }`}
                                                                        >
                                                                            {
                                                                                day.totalPoints
                                                                            }
                                                                            pts
                                                                        </div>
                                                                    )}
                                                                    <div className="mt-1">
                                                                        {status ===
                                                                            "completed" && (
                                                                            <div className="w-2 h-2 bg-green-500 rounded-full mx-auto"></div>
                                                                        )}
                                                                        {status ===
                                                                            "in-progress" && (
                                                                            <div className="w-2 h-2 bg-blue-500 rounded-full mx-auto"></div>
                                                                        )}
                                                                        {status ===
                                                                            "not-started" && (
                                                                            <div className="w-2 h-2 bg-gray-300 rounded-full mx-auto"></div>
                                                                        )}
                                                                    </div>
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                ) : (
                                                    <div className="grid grid-cols-7 gap-2">
                                                        {Array.from(
                                                            { length: 7 },
                                                            (_, i) => (
                                                                <Skeleton
                                                                    key={i}
                                                                    className="h-16 w-full rounded-lg"
                                                                />
                                                            )
                                                        )}
                                                    </div>
                                                )}
                                            </CardContent>
                                        </Card>
                                    );
                                })}
                            </div>
                        </ScrollArea>
                    </TabsContent>{" "}
                    <TabsContent value="statistics" className="mt-6">
                        {completedProblems.length === 0 ? (
                            // Empty state
                            <div className="text-center py-12">
                                <div className="mx-auto w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-4">
                                    <Target className="w-12 h-12 text-muted-foreground" />
                                </div>
                                <h3 className="text-xl font-semibold mb-2">
                                    Start Your DSA Journey
                                </h3>
                                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                                    Complete your first problem to unlock
                                    detailed statistics and insights about your
                                    learning progress.
                                </p>
                                <Button
                                    onClick={() => {
                                        const scheduleTab =
                                            document.querySelector(
                                                '[value="schedule"]'
                                            ) as HTMLButtonElement;
                                        scheduleTab?.click();
                                    }}
                                >
                                    Go to Schedule
                                </Button>
                            </div>
                        ) : (
                            <div className="space-y-8">
                                {/* Overview Cards */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                    <Card>
                                        <CardContent className="p-6">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-primary/10 rounded-lg">
                                                    <Target className="w-5 h-5 text-primary" />
                                                </div>
                                                <div>
                                                    <p className="text-sm text-muted-foreground">
                                                        Completed
                                                    </p>
                                                    <p className="text-2xl font-bold">
                                                        {
                                                            completedProblems.length
                                                        }
                                                        /{totalProblems}
                                                    </p>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <Card>
                                        <CardContent className="p-6">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded-lg">
                                                    <Flame className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                                                </div>
                                                <div>
                                                    <p className="text-sm text-muted-foreground">
                                                        Current Streak
                                                    </p>
                                                    <p className="text-2xl font-bold">
                                                        {streak} days
                                                    </p>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <Card>
                                        <CardContent className="p-6">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                                                    <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                                </div>
                                                <div>
                                                    <p className="text-sm text-muted-foreground">
                                                        Week Progress
                                                    </p>
                                                    <p className="text-2xl font-bold">
                                                        {getWeekProgress(
                                                            Math.ceil(
                                                                currentDay / 7
                                                            )
                                                        )}
                                                        %
                                                    </p>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <Card>
                                        <CardContent className="p-6">
                                            <div>
                                                <p className="text-sm text-muted-foreground mb-2">
                                                    Difficulty Breakdown
                                                </p>
                                                <div className="flex gap-1">
                                                    {Object.entries(
                                                        getDifficultyBreakdown()
                                                    ).map(
                                                        ([
                                                            difficulty,
                                                            count,
                                                        ]) => (
                                                            <Badge
                                                                key={difficulty}
                                                                className={getDifficultyColor(
                                                                    difficulty
                                                                )}
                                                            >
                                                                {difficulty}:{" "}
                                                                {count}
                                                            </Badge>
                                                        )
                                                    )}
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>

                                {/* Progress Charts */}
                                <div className="grid gap-6 lg:grid-cols-2">
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>
                                                Cumulative Progress
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <ResponsiveContainer
                                                width="100%"
                                                height={300}
                                            >
                                                <LineChart
                                                    data={getCumulativeProgressData()}
                                                >
                                                    <CartesianGrid strokeDasharray="3 3" />
                                                    <XAxis dataKey="week" />
                                                    <YAxis />
                                                    <Tooltip />
                                                    <Legend />
                                                    <Line
                                                        type="monotone"
                                                        dataKey="completed"
                                                        stroke="#8884d8"
                                                        strokeWidth={2}
                                                        name="Completed"
                                                    />
                                                    <Line
                                                        type="monotone"
                                                        dataKey="target"
                                                        stroke="#82ca9d"
                                                        strokeDasharray="5 5"
                                                        name="Target"
                                                    />
                                                </LineChart>
                                            </ResponsiveContainer>
                                        </CardContent>
                                    </Card>

                                    <Card>
                                        <CardHeader>
                                            <CardTitle>
                                                Weekly Difficulty Distribution
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <ResponsiveContainer
                                                width="100%"
                                                height={300}
                                            >
                                                <BarChart
                                                    data={getWeeklyDifficultyData()}
                                                >
                                                    <CartesianGrid strokeDasharray="3 3" />
                                                    <XAxis dataKey="week" />
                                                    <YAxis />
                                                    <Tooltip />
                                                    <Legend />
                                                    <Bar
                                                        dataKey="Easy"
                                                        fill="#22c55e"
                                                    />
                                                    <Bar
                                                        dataKey="Medium"
                                                        fill="#f97316"
                                                    />
                                                    <Bar
                                                        dataKey="Hard"
                                                        fill="#ef4444"
                                                    />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </CardContent>
                                    </Card>
                                </div>

                                {/* Weekly Progress Bars */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle>
                                            All Weeks Progress
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-3">
                                            {Array.from(
                                                { length: 12 },
                                                (_, i) => i + 1
                                            ).map((weekNum) => {
                                                const progress =
                                                    getWeekProgress(weekNum);
                                                return (
                                                    <div
                                                        key={weekNum}
                                                        className="flex items-center gap-3"
                                                    >
                                                        <div className="w-16 text-sm font-medium">
                                                            Week {weekNum}
                                                        </div>
                                                        <Progress
                                                            value={progress}
                                                            className="flex-1"
                                                        />
                                                        <div className="w-12 text-sm text-muted-foreground text-right">
                                                            {progress}%
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Topic Analysis */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Topic Analysis</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-4">
                                            {Object.entries(
                                                getTopicProgress()
                                            ).map(([topic, data]) => (
                                                <div
                                                    key={topic}
                                                    className="space-y-2"
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <button
                                                            onClick={() =>
                                                                handleTopicClick(
                                                                    topic
                                                                )
                                                            }
                                                            className="font-medium hover:text-primary transition-colors text-left"
                                                        >
                                                            {topic}
                                                        </button>
                                                        <span className="text-sm text-muted-foreground">
                                                            {data.completed}/
                                                            {data.total} (
                                                            {data.percentage}%)
                                                        </span>
                                                    </div>
                                                    <Progress
                                                        value={data.percentage}
                                                        className={`h-2 ${
                                                            data.percentage >=
                                                            80
                                                                ? "bg-green-100 dark:bg-green-900"
                                                                : data.percentage <
                                                                  30
                                                                ? "bg-red-100 dark:bg-red-900"
                                                                : ""
                                                        }`}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Insights Accordion */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle>
                                            Insights & Recommendations
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <Accordion
                                            type="single"
                                            collapsible
                                            className="w-full"
                                        >
                                            <AccordionItem value="performance">
                                                <AccordionTrigger>
                                                    Performance Metrics
                                                </AccordionTrigger>
                                                <AccordionContent>
                                                    <div className="space-y-4">
                                                        <div className="grid grid-cols-2 gap-4">
                                                            <div>
                                                                <p className="text-sm text-muted-foreground">
                                                                    Avg
                                                                    Problems/Day
                                                                </p>
                                                                <p className="text-lg font-semibold">
                                                                    {(
                                                                        completedProblems.length /
                                                                        Math.max(
                                                                            currentDay -
                                                                                1,
                                                                            1
                                                                        )
                                                                    ).toFixed(
                                                                        1
                                                                    )}
                                                                </p>
                                                            </div>
                                                            <div>
                                                                <p className="text-sm text-muted-foreground">
                                                                    Completion
                                                                    Rate
                                                                </p>
                                                                <p className="text-lg font-semibold">
                                                                    {Math.round(
                                                                        (completedProblems.length /
                                                                            totalProblems) *
                                                                            100
                                                                    )}
                                                                    %
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <Alert>
                                                            <TrendingUp className="h-4 w-4" />
                                                            <AlertDescription>
                                                                {streak > 0
                                                                    ? `You're on a ${streak}-day streak! Keep it up!`
                                                                    : "Start building your daily streak by completing problems consistently."}
                                                            </AlertDescription>
                                                        </Alert>
                                                    </div>
                                                </AccordionContent>
                                            </AccordionItem>

                                            <AccordionItem value="predictions">
                                                <AccordionTrigger>
                                                    Predictions & Goals
                                                </AccordionTrigger>
                                                <AccordionContent>
                                                    <div className="space-y-4">
                                                        <div>
                                                            <p className="text-sm text-muted-foreground">
                                                                Estimated
                                                                Completion Date
                                                            </p>
                                                            <p className="text-lg font-semibold">
                                                                {new Date(
                                                                    Date.now() +
                                                                        ((totalProblems -
                                                                            completedProblems.length) /
                                                                            (completedProblems.length /
                                                                                Math.max(
                                                                                    currentDay -
                                                                                        1,
                                                                                    1
                                                                                ))) *
                                                                            24 *
                                                                            60 *
                                                                            60 *
                                                                            1000
                                                                ).toLocaleDateString()}
                                                            </p>
                                                        </div>
                                                        <div>
                                                            <p className="text-sm text-muted-foreground">
                                                                Recommended
                                                                Daily Goal
                                                            </p>
                                                            <p className="text-lg font-semibold">
                                                                {Math.ceil(
                                                                    (totalProblems -
                                                                        completedProblems.length) /
                                                                        Math.max(
                                                                            84 -
                                                                                currentDay,
                                                                            1
                                                                        )
                                                                )}{" "}
                                                                problems/day
                                                            </p>
                                                        </div>
                                                    </div>
                                                </AccordionContent>
                                            </AccordionItem>

                                            <AccordionItem value="recommendations">
                                                <AccordionTrigger>
                                                    Recommendations
                                                </AccordionTrigger>
                                                <AccordionContent>
                                                    <div className="space-y-4">
                                                        {Object.entries(
                                                            getTopicProgress()
                                                        )
                                                            .filter(
                                                                ([, data]) =>
                                                                    data.percentage <
                                                                    30
                                                            )
                                                            .slice(0, 3)
                                                            .map(([topic]) => (
                                                                <Alert
                                                                    key={topic}
                                                                >
                                                                    <Target className="h-4 w-4" />
                                                                    <AlertDescription>
                                                                        Focus on{" "}
                                                                        <strong>
                                                                            {
                                                                                topic
                                                                            }
                                                                        </strong>{" "}
                                                                        - you
                                                                        have
                                                                        less
                                                                        than 30%
                                                                        completion
                                                                        in this
                                                                        area.
                                                                    </AlertDescription>
                                                                </Alert>
                                                            ))}
                                                        {Object.entries(
                                                            getTopicProgress()
                                                        ).filter(
                                                            ([, data]) =>
                                                                data.percentage <
                                                                30
                                                        ).length === 0 && (
                                                            <Alert>
                                                                <Award className="h-4 w-4" />
                                                                <AlertDescription>
                                                                    Great job!
                                                                    You're
                                                                    maintaining
                                                                    good balance
                                                                    across all
                                                                    topics.
                                                                </AlertDescription>
                                                            </Alert>
                                                        )}
                                                    </div>
                                                </AccordionContent>
                                            </AccordionItem>

                                            <AccordionItem value="achievements">
                                                <AccordionTrigger>
                                                    Achievements
                                                </AccordionTrigger>
                                                <AccordionContent>
                                                    <div className="grid gap-3 sm:grid-cols-2">
                                                        {getAchievements().map(
                                                            (
                                                                achievement,
                                                                index
                                                            ) => (
                                                                <div
                                                                    key={index}
                                                                    className="flex items-center gap-3 p-3 border rounded-lg"
                                                                >
                                                                    <span className="text-2xl">
                                                                        {
                                                                            achievement.icon
                                                                        }
                                                                    </span>
                                                                    <div>
                                                                        <p className="font-medium">
                                                                            {
                                                                                achievement.name
                                                                            }
                                                                        </p>
                                                                        <p className="text-sm text-muted-foreground">
                                                                            {
                                                                                achievement.description
                                                                            }
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            )
                                                        )}
                                                        {getAchievements()
                                                            .length === 0 && (
                                                            <p className="text-muted-foreground col-span-2 text-center py-4">
                                                                Complete more
                                                                problems to
                                                                unlock
                                                                achievements!
                                                            </p>
                                                        )}
                                                    </div>
                                                </AccordionContent>
                                            </AccordionItem>
                                        </Accordion>
                                    </CardContent>
                                </Card>
                            </div>
                        )}
                    </TabsContent>
                    <TabsContent value="settings" className="mt-6">
                        <div className="grid gap-6 md:grid-cols-2">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Data Management</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div>
                                        <h4 className="font-medium mb-2">
                                            Export Progress
                                        </h4>
                                        <p className="text-sm text-muted-foreground mb-3">
                                            Download your progress data as a
                                            JSON file for backup.
                                        </p>
                                        <Button
                                            onClick={() => {
                                                const data = exportProgress();
                                                const blob = new Blob([data], {
                                                    type: "application/json",
                                                });
                                                const url =
                                                    URL.createObjectURL(blob);
                                                const a =
                                                    document.createElement("a");
                                                a.href = url;
                                                a.download = `dsa-progress-${
                                                    new Date()
                                                        .toISOString()
                                                        .split("T")[0]
                                                }.json`;
                                                a.click();
                                                URL.revokeObjectURL(url);
                                            }}
                                            className="w-full"
                                        >
                                            Export Progress
                                        </Button>
                                    </div>

                                    <Separator />

                                    <div>
                                        <h4 className="font-medium mb-2">
                                            Import Progress
                                        </h4>
                                        <p className="text-sm text-muted-foreground mb-3">
                                            Upload a previously exported
                                            progress file to restore your data.
                                        </p>
                                        <input
                                            type="file"
                                            accept=".json"
                                            onChange={(e) => {
                                                const file =
                                                    e.target.files?.[0];
                                                if (file) {
                                                    const reader =
                                                        new FileReader();
                                                    reader.onload = (event) => {
                                                        const content = event
                                                            .target
                                                            ?.result as string;
                                                        if (
                                                            content &&
                                                            importProgress(
                                                                content
                                                            )
                                                        ) {
                                                            alert(
                                                                "Progress imported successfully!"
                                                            );
                                                        } else {
                                                            alert(
                                                                "Failed to import progress. Please check the file format."
                                                            );
                                                        }
                                                    };
                                                    reader.readAsText(file);
                                                }
                                            }}
                                            className="w-full"
                                        />
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-destructive">
                                        Danger Zone
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div>
                                        <h4 className="font-medium mb-2">
                                            Reset All Progress
                                        </h4>
                                        <p className="text-sm text-muted-foreground mb-3">
                                            This will permanently delete all
                                            your progress data. This action
                                            cannot be undone.
                                        </p>
                                        <Button
                                            variant="destructive"
                                            onClick={resetProgress}
                                            className="w-full"
                                        >
                                            Reset All Progress
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>
                </Tabs>
            </main>

            {/* Day Detail Dialog */}
            <Dialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
            >
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-auto">
                    <DialogTitle>Day Details</DialogTitle>
                    {selectedDay && (
                        <div className="flex flex-col gap-y-6">
                            {/* Header */}
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-2xl font-bold">
                                        Day {selectedDay.dayNum} of 84
                                    </h2>
                                    <p className="text-muted-foreground">
                                        Week {selectedDay.weekNum}
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={selectedDay.dayNum === 1}
                                        onClick={() => handleSwipeDay("prev")}
                                        className="touch-manipulation min-h-[44px] min-w-[44px]"
                                    >
                                        <ChevronLeft className="w-4 h-4" />
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={selectedDay.dayNum === 84}
                                        onClick={() => handleSwipeDay("next")}
                                        className="touch-manipulation min-h-[44px] min-w-[44px]"
                                    >
                                        <ChevronRight className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>

                            {/* Topics */}
                            <div>
                                <h3 className="font-semibold mb-2">Topics</h3>
                                <div className="flex flex-wrap gap-2">
                                    {selectedDay.topics.map((topic) => (
                                        <Badge key={topic} variant="secondary">
                                            {topic}
                                        </Badge>
                                    ))}
                                </div>
                            </div>

                            <Separator />

                            {/* Problems */}
                            <div>
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="font-semibold">Problems</h3>
                                    <div className="text-sm text-muted-foreground">
                                        {
                                            selectedDay.problems.filter((p) =>
                                                completedProblems.includes(p.id)
                                            ).length
                                        }{" "}
                                        / {selectedDay.problems.length}{" "}
                                        completed
                                    </div>
                                </div>
                                <Progress
                                    value={
                                        (selectedDay.problems.filter((p) =>
                                            completedProblems.includes(p.id)
                                        ).length /
                                            selectedDay.problems.length) *
                                        100
                                    }
                                    className="mb-4"
                                />
                                <ScrollArea className="h-96">
                                    <div className="space-y-3">
                                        {selectedDay.problems.map((problem) => (
                                            <div
                                                key={problem.id}
                                                className="flex items-center gap-3 p-3 border rounded-lg"
                                            >
                                                <Checkbox
                                                    checked={completedProblems.includes(
                                                        problem.id
                                                    )}
                                                    onCheckedChange={() =>
                                                        enhancedToggleProblemCompletion(
                                                            problem.id
                                                        )
                                                    }
                                                    className="touch-manipulation min-h-[44px] min-w-[44px]"
                                                />
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-medium">
                                                            #{problem.number}
                                                        </span>
                                                        <span className="text-sm">
                                                            {problem.title}
                                                        </span>
                                                    </div>
                                                </div>
                                                <Badge
                                                    className={getDifficultyColor(
                                                        problem.difficulty
                                                    )}
                                                >
                                                    {problem.difficulty}
                                                </Badge>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    asChild
                                                    className="touch-manipulation min-h-[44px] min-w-[44px]"
                                                >
                                                    <a
                                                        href={problem.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        aria-label={`View problem ${problem.number} on LeetCode`}
                                                    >
                                                        <ExternalLink className="w-4 h-4" />
                                                    </a>
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                </ScrollArea>
                            </div>

                            {/* Quick Actions for Mobile */}
                            {isMobile && (
                                <div className="border-t pt-4">
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            className="flex-1 touch-manipulation min-h-[44px]"
                                            onClick={() => {
                                                const incompleteProblems =
                                                    selectedDay.problems.filter(
                                                        (p) =>
                                                            !completedProblems.includes(
                                                                p.id
                                                            )
                                                    );
                                                if (
                                                    incompleteProblems.length >
                                                    0
                                                ) {
                                                    enhancedToggleProblemCompletion(
                                                        incompleteProblems[0].id
                                                    );
                                                }
                                            }}
                                        >
                                            <CheckCircle className="w-4 h-4 mr-2" />
                                            Mark Next
                                        </Button>
                                        <Button
                                            variant="outline"
                                            className="flex-1 touch-manipulation min-h-[44px]"
                                            onClick={() => {
                                                selectedDay.problems.forEach(
                                                    (problem) => {
                                                        if (
                                                            !completedProblems.includes(
                                                                problem.id
                                                            )
                                                        ) {
                                                            enhancedToggleProblemCompletion(
                                                                problem.id
                                                            );
                                                        }
                                                    }
                                                );
                                            }}
                                        >
                                            <Trophy className="w-4 h-4 mr-2" />
                                            Complete All
                                        </Button>
                                    </div>
                                </div>
                            )}

                            {/* Study Tips */}
                            {/* <div className="border-t pt-4">
                                <details className="group">
                                    <summary className="cursor-pointer font-semibold flex items-center gap-2 touch-manipulation min-h-[44px]">
                                        Study Tips{" "}
                                        <span className="text-muted-foreground text-sm">
                                            (Click to expand)
                                        </span>
                                    </summary>
                                    <div className="mt-3 text-sm text-muted-foreground">
                                        <p>
                                            Focus on understanding the core
                                            concepts rather than memorizing
                                            solutions. Practice explaining your
                                            approach out loud before coding.
                                        </p>
                                        {selectedDay.weekNum <= 3 && (
                                            <p className="mt-2">
                                                This is a foundation week - take
                                                time to understand each data
                                                structure thoroughly.
                                            </p>
                                        )}
                                        {selectedDay.weekNum > 3 &&
                                            selectedDay.weekNum <= 6 && (
                                                <p className="mt-2">
                                                    Medium problems require
                                                    careful analysis. Consider
                                                    time/space complexity
                                                    trade-offs.
                                                </p>
                                            )}
                                        {selectedDay.weekNum > 6 && (
                                            <p className="mt-2">
                                                Advanced problems often combine
                                                multiple concepts. Break them
                                                down step by step.
                                            </p>
                                        )}
                                    </div>
                                </details>
                            </div> */}
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Topic Filter Dialog */}
            <Dialog open={topicDialogOpen} onOpenChange={setTopicDialogOpen}>
                <DialogContent className="max-w-4xl max-h-[80vh]">
                    <DialogHeader>
                        <DialogTitle>
                            {topicFilter
                                ? `${topicFilter} Problems`
                                : "Topic Problems"}
                        </DialogTitle>
                    </DialogHeader>
                    {topicFilter && (
                        <div className="space-y-6">
                            <div>
                                <h2 className="text-2xl font-bold">
                                    {topicFilter} Problems
                                </h2>
                                <p className="text-muted-foreground">
                                    {getTopicProgress()[topicFilter]
                                        ?.completed || 0}{" "}
                                    of{" "}
                                    {getTopicProgress()[topicFilter]?.total ||
                                        0}{" "}
                                    completed
                                </p>
                            </div>

                            <ScrollArea className="h-96">
                                <div className="space-y-3">
                                    {getFilteredProblemsByTopic(
                                        topicFilter
                                    ).map((problem) => (
                                        <div
                                            key={problem.id}
                                            className="flex items-center gap-3 p-3 border rounded-lg"
                                        >
                                            <Checkbox
                                                checked={completedProblems.includes(
                                                    problem.id
                                                )}
                                                onCheckedChange={() =>
                                                    toggleProblemCompletion(
                                                        problem.id
                                                    )
                                                }
                                            />
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-medium">
                                                        #{problem.number}
                                                    </span>
                                                    <span className="text-sm">
                                                        {problem.title}
                                                    </span>
                                                </div>
                                            </div>
                                            <Badge
                                                className={getDifficultyColor(
                                                    problem.difficulty
                                                )}
                                            >
                                                {problem.difficulty}
                                            </Badge>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                asChild
                                            >
                                                <a
                                                    href={problem.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    <ExternalLink className="w-4 h-4" />
                                                </a>
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            </ScrollArea>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Onboarding Dialog */}
            <Dialog open={showOnboarding} onOpenChange={() => {}}>
                <DialogContent className="max-w-md" showCloseButton={false}>
                    <DialogHeader>
                        <DialogTitle className="sr-only">
                            {onboardingStep === 0 && "Welcome to DSA Learning"}
                            {onboardingStep === 1 && "Track Your Progress"}
                            {onboardingStep === 2 && "Get Started"}
                        </DialogTitle>
                    </DialogHeader>
                    <div className="text-center space-y-6">
                        {onboardingStep === 0 && (
                            <>
                                <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                                    <Star className="w-8 h-8 text-primary" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold mb-2">
                                        Welcome to DSA Learning!
                                    </h2>
                                    <p className="text-muted-foreground">
                                        Start your 3-month journey to master
                                        Data Structures and Algorithms with this
                                        comprehensive LeetCode study plan.
                                    </p>
                                </div>
                            </>
                        )}
                        {onboardingStep === 1 && (
                            <>
                                <div className="mx-auto w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                                    <Target className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold mb-2">
                                        Track Your Progress
                                    </h2>
                                    <p className="text-muted-foreground">
                                        Complete problems daily, track your
                                        streak, and unlock achievements. Your
                                        progress is automatically saved.
                                    </p>
                                </div>
                            </>
                        )}
                        {onboardingStep === 2 && (
                            <>
                                <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                                    <TrendingUp className="w-8 h-8 text-green-600 dark:text-green-400" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold mb-2">
                                        Get Started!
                                    </h2>
                                    <p className="text-muted-foreground">
                                        Click on any day to view problems, mark
                                        them complete, and watch your skills
                                        grow. Let's begin!
                                    </p>
                                </div>
                            </>
                        )}
                        <div className="flex gap-2 justify-center">
                            <Button
                                variant="outline"
                                onClick={handleOnboardingSkip}
                            >
                                Skip
                            </Button>
                            <Button onClick={handleOnboardingNext}>
                                {onboardingStep === 2 ? "Get Started" : "Next"}
                            </Button>
                        </div>
                        <div className="flex justify-center gap-1">
                            {[0, 1, 2].map((step) => (
                                <div
                                    key={step}
                                    className={`w-2 h-2 rounded-full ${
                                        step === onboardingStep
                                            ? "bg-primary"
                                            : "bg-muted"
                                    }`}
                                />
                            ))}
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Confetti Animation */}
            {showConfetti && (
                <Confetti
                    width={window.innerWidth}
                    height={window.innerHeight}
                    recycle={false}
                    numberOfPieces={200}
                    gravity={0.3}
                />
            )}

            {/* Toast Notifications */}
            <Toaster position="bottom-right" />
        </div>
    );
}
