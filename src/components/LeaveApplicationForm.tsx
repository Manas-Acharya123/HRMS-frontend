import { useState, useEffect } from "react";
import { Calendar, Send, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

interface LeaveBalance {
    sick: number;
    vacation: number;
    personal: number;
}

export function LeaveApplicationForm() {
    const [leaveType, setLeaveType] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [reason, setReason] = useState("");
    const [loading, setLoading] = useState(false);
    const [leaveBalance, setLeaveBalance] = useState<LeaveBalance>({
        sick: 12,
        vacation: 20,
        personal: 5,
    });
    const { toast } = useToast();

    useEffect(() => {
        // Load leave balance from localStorage
        const userEmail = localStorage.getItem("userEmail");
        const balanceKey = `leaveBalance_${userEmail}`;
        const savedBalance = localStorage.getItem(balanceKey);
        if (savedBalance) {
            setLeaveBalance(JSON.parse(savedBalance));
        }
    }, []);

    const calculateDays = () => {
        if (!startDate || !endDate) return 0;
        const start = new Date(startDate);
        const end = new Date(endDate);
        const diffTime = Math.abs(end.getTime() - start.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        return diffDays;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!leaveType || !startDate || !endDate || !reason.trim()) {
            toast({
                title: "Missing Information",
                description: "Please fill in all fields",
                variant: "destructive",
            });
            return;
        }

        const days = calculateDays();

        // Check leave balance
        const balanceKey = leaveType.toLowerCase() as keyof LeaveBalance;
        if (leaveBalance[balanceKey] < days) {
            toast({
                title: "Insufficient Leave Balance",
                description: `You only have ${leaveBalance[balanceKey]} ${leaveType} days available`,
                variant: "destructive",
            });
            return;
        }

        setLoading(true);

        // Create leave request
        const userEmail = localStorage.getItem("userEmail");
        const userName = localStorage.getItem("userName") || "Employee";

        const leaveRequest = {
            id: Date.now().toString(),
            employeeEmail: userEmail,
            employeeName: userName,
            leaveType,
            startDate,
            endDate,
            reason,
            days,
            status: "Pending",
            appliedDate: new Date().toISOString(),
        };

        // Save to localStorage
        const existingRequests = JSON.parse(localStorage.getItem("leaveRequests") || "[]");
        existingRequests.push(leaveRequest);
        localStorage.setItem("leaveRequests", JSON.stringify(existingRequests));

        setTimeout(() => {
            setLoading(false);
            toast({
                title: "Leave Request Submitted ✅",
                description: `Your ${leaveType} leave request for ${days} day(s) has been submitted`,
            });

            // Reset form
            setLeaveType("");
            setStartDate("");
            setEndDate("");
            setReason("");
        }, 500);
    };

    const days = calculateDays();

    return (
        <Card className="border-2 border-blue-100 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
                <CardTitle className="flex items-center gap-2 text-blue-900">
                    <Calendar className="h-6 w-6 text-blue-600" />
                    Apply for Leave
                </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
                {/* Leave Balance Display */}
                <div className="mb-6 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border-2 border-green-200">
                    <h3 className="font-semibold text-green-900 mb-3">Your Leave Balance</h3>
                    <div className="grid grid-cols-3 gap-4">
                        <div className="text-center">
                            <div className="text-2xl font-bold text-green-700">{leaveBalance.sick}</div>
                            <div className="text-sm text-green-600">Sick Leave</div>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl font-bold text-blue-700">{leaveBalance.vacation}</div>
                            <div className="text-sm text-blue-600">Vacation</div>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl font-bold text-purple-700">{leaveBalance.personal}</div>
                            <div className="text-sm text-purple-600">Personal</div>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Leave Type */}
                    <div>
                        <Label htmlFor="leaveType" className="text-gray-700 font-medium">
                            Leave Type *
                        </Label>
                        <Select value={leaveType} onValueChange={setLeaveType}>
                            <SelectTrigger className="border-gray-300 focus:ring-blue-500">
                                <SelectValue placeholder="Select leave type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Sick">Sick Leave</SelectItem>
                                <SelectItem value="Vacation">Vacation</SelectItem>
                                <SelectItem value="Personal">Personal Leave</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Date Range */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="startDate" className="text-gray-700 font-medium">
                                Start Date *
                            </Label>
                            <Input
                                id="startDate"
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="border-gray-300 focus:ring-blue-500"
                                min={new Date().toISOString().split('T')[0]}
                            />
                        </div>
                        <div>
                            <Label htmlFor="endDate" className="text-gray-700 font-medium">
                                End Date *
                            </Label>
                            <Input
                                id="endDate"
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="border-gray-300 focus:ring-blue-500"
                                min={startDate || new Date().toISOString().split('T')[0]}
                            />
                        </div>
                    </div>

                    {/* Days calculation */}
                    {days > 0 && (
                        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                            <p className="text-sm text-blue-800">
                                Total Days: <span className="font-bold text-lg">{days}</span> day{days > 1 ? 's' : ''}
                            </p>
                        </div>
                    )}

                    {/* Reason */}
                    <div>
                        <Label htmlFor="reason" className="text-gray-700 font-medium">
                            Reason *
                        </Label>
                        <Textarea
                            id="reason"
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="Please provide a reason for your leave request..."
                            className="border-gray-300 focus:ring-blue-500 min-h-24"
                        />
                    </div>

                    {/* Submit Button */}
                    <div className="flex gap-3 pt-2">
                        <Button
                            type="submit"
                            disabled={loading}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2"
                        >
                            {loading ? (
                                "Submitting..."
                            ) : (
                                <>
                                    <Send className="mr-2 h-4 w-4" />
                                    Submit Leave Request
                                </>
                            )}
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                                setLeaveType("");
                                setStartDate("");
                                setEndDate("");
                                setReason("");
                            }}
                            className="px-6"
                        >
                            <X className="mr-2 h-4 w-4" />
                            Clear
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
