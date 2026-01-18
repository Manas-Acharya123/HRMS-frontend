import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AVAILABLE_BADGES, calculateBadgeProgress, type Badge as BadgeType } from "@/utils/badges";
import { Trophy, Lock } from "lucide-react";
import { useEffect, useState } from "react";

export function AchievementBadges() {
    const [progress, setProgress] = useState<any>(null);
    const userEmail = localStorage.getItem("userEmail") || "";

    useEffect(() => {
        const prog = calculateBadgeProgress(userEmail);
        setProgress(prog);
    }, [userEmail]);

    if (!progress) return null;

    const earnedBadges = AVAILABLE_BADGES.filter(badge =>
        progress.earnedBadges.includes(badge.id)
    );

    const lockedBadges = AVAILABLE_BADGES.filter(badge =>
        !progress.earnedBadges.includes(badge.id)
    );

    const renderBadge = (badge: BadgeType, isLocked: boolean) => {
        const Icon = badge.icon;

        return (
            <div
                key={badge.id}
                className={`relative p-4 rounded-lg border-2 transition-all ${isLocked
                        ? "bg-gray-50 border-gray-200 opacity-60"
                        : `${badge.bgColor} border-current ${badge.color} hover:shadow-lg transform hover:scale-105`
                    }`}
            >
                {isLocked && (
                    <div className="absolute top-2 right-2">
                        <Lock className="h-4 w-4 text-gray-400" />
                    </div>
                )}

                <div className="flex flex-col items-center text-center gap-2">
                    <div className={`p-3 rounded-full ${isLocked ? "bg-gray-200" : badge.bgColor}`}>
                        <Icon className={`h-8 w-8 ${isLocked ? "text-gray-400" : badge.color}`} />
                    </div>

                    <div>
                        <h3 className={`font-bold ${isLocked ? "text-gray-500" : "text-gray-800"}`}>
                            {badge.name}
                        </h3>
                        <p className={`text-xs mt-1 ${isLocked ? "text-gray-400" : "text-gray-600"}`}>
                            {badge.description}
                        </p>
                    </div>

                    {!isLocked && (
                        <Badge className="bg-green-100 text-green-700 text-xs">
                            ✓ Earned
                        </Badge>
                    )}

                    {isLocked && (
                        <div className="mt-2">
                            <div className="text-xs text-gray-500">
                                Progress: {getProgress(badge, progress)} / {badge.requirement}
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                                <div
                                    className="bg-blue-500 h-2 rounded-full transition-all"
                                    style={{
                                        width: `${Math.min(
                                            100,
                                            (getProgress(badge, progress) / badge.requirement) * 100
                                        )}%`,
                                    }}
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    const getProgress = (badge: BadgeType, progress: any): number => {
        switch (badge.criteria) {
            case "tasksCompleted":
                return progress.tasksCompleted;
            case "earlyCompletions":
                return progress.earlyCompletions;
            case "perfectWeeks":
                return progress.perfectWeeks;
            case "checkInStreak":
                return progress.checkInStreak;
            case "completionRate":
                return progress.completionRate;
            case "monthlyExcellence":
                return progress.monthlyExcellence;
            default:
                return 0;
        }
    };

    return (
        <Card className="border-2 border-purple-100 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
                <CardTitle className="flex items-center gap-2 text-purple-900">
                    <Trophy className="h-6 w-6 text-purple-600" />
                    Achievement Badges
                </CardTitle>
                <p className="text-sm text-purple-700">
                    {earnedBadges.length} of {AVAILABLE_BADGES.length} badges earned
                </p>
            </CardHeader>
            <CardContent className="p-6">
                {/* Earned Badges */}
                {earnedBadges.length > 0 && (
                    <div className="mb-6">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <span className="text-2xl">🏆</span> Earned Badges ({earnedBadges.length})
                        </h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {earnedBadges.map((badge) => renderBadge(badge, false))}
                        </div>
                    </div>
                )}

                {/* Locked Badges */}
                {lockedBadges.length > 0 && (
                    <div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <Lock className="h-5 w-5 text-gray-400" />
                            Locked Badges ({lockedBadges.length})
                        </h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {lockedBadges.map((badge) => renderBadge(badge, true))}
                        </div>
                    </div>
                )}

                {earnedBadges.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                        <Trophy className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                        <p className="text-lg font-medium">Start earning badges!</p>
                        <p className="text-sm mt-2">Complete tasks and maintain streaks to unlock achievements</p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
