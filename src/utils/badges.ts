import { Trophy, Star, Zap, Target, Award, Crown, Flame, TrendingUp } from "lucide-react";

export interface Badge {
    id: string;
    name: string;
    description: string;
    icon: any;
    color: string;
    bgColor: string;
    criteria: string;
    requirement: number;
    category: "completion" | "efficiency" | "streak" | "quality";
}

export const AVAILABLE_BADGES: Badge[] = [
    {
        id: "task_master_10",
        name: "Task Starter",
        description: "Complete 10 tasks",
        icon: Target,
        color: "text-blue-600",
        bgColor: "bg-blue-100",
        criteria: "tasksCompleted",
        requirement: 10,
        category: "completion",
    },
    {
        id: "task_master_50",
        name: "Task Achiever",
        description: "Complete 50 tasks",
        icon: Trophy,
        color: "text-purple-600",
        bgColor: "bg-purple-100",
        criteria: "tasksCompleted",
        requirement: 50,
        category: "completion",
    },
    {
        id: "task_master_100",
        name: "Task Champion",
        description: "Complete 100 tasks",
        icon: Crown,
        color: "text-yellow-600",
        bgColor: "bg-yellow-100",
        criteria: "tasksCompleted",
        requirement: 100,
        category: "completion",
    },
    {
        id: "speedster",
        name: "Speedster",
        description: "Complete 10 tasks before deadline",
        icon: Zap,
        color: "text-orange-600",
        bgColor: "bg-orange-100",
        criteria: "earlyCompletions",
        requirement: 10,
        category: "efficiency",
    },
    {
        id: "perfect_week",
        name: "Perfect Week",
        description: "Complete all tasks in a week",
        icon: Star,
        color: "text-green-600",
        bgColor: "bg-green-100",
        criteria: "perfectWeeks",
        requirement: 1,
        category: "quality",
    },
    {
        id: "streak_5",
        name: "5-Day Streak",
        description: "Check in for 5 consecutive days",
        icon: Flame,
        color: "text-red-600",
        bgColor: "bg-red-100",
        criteria: "checkInStreak",
        requirement: 5,
        category: "streak",
    },
    {
        id: "high_performer",
        name: "High Performer",
        description: "Maintain 90%+ task completion rate",
        icon: TrendingUp,
        color: "text-indigo-600",
        bgColor: "bg-indigo-100",
        criteria: "completionRate",
        requirement: 90,
        category: "efficiency",
    },
    {
        id: "excellence_award",
        name: "Excellence Award",
        description: "Achieve perfect attendance & task completion for a month",
        icon: Award,
        color: "text-pink-600",
        bgColor: "bg-pink-100",
        criteria: "monthlyExcellence",
        requirement: 1,
        category: "quality",
    },
];

export interface EmployeeBadgeProgress {
    tasksCompleted: number;
    earlyCompletions: number;
    perfectWeeks: number;
    checkInStreak: number;
    completionRate: number;
    monthlyExcellence: number;
    earnedBadges: string[]; // Badge IDs
}

export const calculateBadgeProgress = (employeeEmail: string): EmployeeBadgeProgress => {
    // Get employee data from localStorage
    const checkInStreak = parseInt(localStorage.getItem(`checkInStreak_${employeeEmail}`) || "0");

    // Mock data - in real app, fetch from API
    return {
        tasksCompleted: 25,
        earlyCompletions: 8,
        perfectWeeks: 0,
        checkInStreak,
        completionRate: 85,
        monthlyExcellence: 0,
        earnedBadges: localStorage.getItem(`badges_${employeeEmail}`)
            ? JSON.parse(localStorage.getItem(`badges_${employeeEmail}`)!)
            : [],
    };
};

export const checkAndAwardBadges = (employeeEmail: string): string[] => {
    const progress = calculateBadgeProgress(employeeEmail);
    const newBadges: string[] = [];

    AVAILABLE_BADGES.forEach((badge) => {
        if (progress.earnedBadges.includes(badge.id)) {
            return; // Already earned
        }

        let earned = false;

        switch (badge.criteria) {
            case "tasksCompleted":
                earned = progress.tasksCompleted >= badge.requirement;
                break;
            case "earlyCompletions":
                earned = progress.earlyCompletions >= badge.requirement;
                break;
            case "perfectWeeks":
                earned = progress.perfectWeeks >= badge.requirement;
                break;
            case "checkInStreak":
                earned = progress.checkInStreak >= badge.requirement;
                break;
            case "completionRate":
                earned = progress.completionRate >= badge.requirement;
                break;
            case "monthlyExcellence":
                earned = progress.monthlyExcellence >= badge.requirement;
                break;
        }

        if (earned) {
            progress.earnedBadges.push(badge.id);
            newBadges.push(badge.id);
        }
    });

    // Save updated badges
    localStorage.setItem(`badges_${employeeEmail}`, JSON.stringify(progress.earnedBadges));

    return newBadges;
};
