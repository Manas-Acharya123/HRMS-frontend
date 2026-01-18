import { Layout } from "@/components/Layout";
import { LeaveApplicationForm } from "@/components/LeaveApplicationForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock } from "lucide-react";

interface LeaveRequest {
    id: string;
    leaveType: string;
    startDate: string;
    endDate: string;
    reason: string;
    days: number;
    status: "Pending" | "Approved" | "Rejected";
    appliedDate: string;
}

export function EmployeeLeaveApplication() {
    const [myRequests, setMyRequests] = useState<LeaveRequest[]>([]);

    useEffect(() => {
        loadMyRequests();
    }, []);

    const loadMyRequests = () => {
        const userEmail = localStorage.getItem("userEmail");
        const allRequests = JSON.parse(localStorage.getItem("leaveRequests") || "[]");
        const myLeaves = allRequests.filter((req: any) => req.employeeEmail === userEmail);
        setMyRequests(myLeaves);
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "Pending":
                return <Badge className="bg-yellow-100 text-yellow-700">⏳ Pending</Badge>;
            case "Approved":
                return <Badge className="bg-green-100 text-green-700">✅ Approved</Badge>;
            case "Rejected":
                return <Badge className="bg-red-100 text-red-700">❌ Rejected</Badge>;
            default:
                return <Badge>{status}</Badge>;
        }
    };

    const getLeaveTypeColor = (type: string) => {
        switch (type) {
            case "Sick": return "text-red-600 bg-red-50";
            case "Vacation": return "text-blue-600 bg-blue-50";
            case "Personal": return "text-purple-600 bg-purple-50";
            default: return "text-gray-600 bg-gray-50";
        }
    };

    // Refresh requests after form submission
    useEffect(() => {
        const interval = setInterval(loadMyRequests, 2000);
        return () => clearInterval(interval);
    }, []);

    return (
        <Layout>
            <div className="space-y-6">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                        Leave Application
                    </h1>
                    <p className="text-gray-500 mt-1">
                        Apply for leave and track your requests
                    </p>
                </div>

                {/* Leave Application Form */}
                <LeaveApplicationForm />

                {/* My Leave Requests */}
                <Card>
                    <CardHeader>
                        <CardTitle>My Leave Requests ({myRequests.length})</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {myRequests.length === 0 ? (
                            <div className="text-center py-12 text-gray-500">
                                <Calendar className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                                <p>No leave requests yet</p>
                                <p className="text-sm mt-1">Submit your first leave request above</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {myRequests.sort((a, b) => new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime()).map((request) => (
                                    <Card key={request.id} className="border-2 hover:shadow-lg transition-shadow">
                                        <CardContent className="p-4">
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-3">
                                                        <Badge className={getLeaveTypeColor(request.leaveType)}>
                                                            {request.leaveType}
                                                        </Badge>
                                                        {getStatusBadge(request.status)}
                                                    </div>

                                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-3">
                                                        <div>
                                                            <p className="text-xs text-gray-500">Duration</p>
                                                            <p className="font-semibold">{request.days} day{request.days > 1 ? 's' : ''}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-xs text-gray-500">Start Date</p>
                                                            <p className="font-semibold">{new Date(request.startDate).toLocaleDateString()}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-xs text-gray-500">End Date</p>
                                                            <p className="font-semibold">{new Date(request.endDate).toLocaleDateString()}</p>
                                                        </div>
                                                    </div>

                                                    <div className="p-3 bg-gray-50 rounded-lg mb-3">
                                                        <p className="text-xs text-gray-500 mb-1">Reason</p>
                                                        <p className="text-sm text-gray-700">{request.reason}</p>
                                                    </div>

                                                    <div className="flex items-center gap-1 text-xs text-gray-500">
                                                        <Clock className="h-3 w-3" />
                                                        Applied: {new Date(request.appliedDate).toLocaleDateString()}
                                                    </div>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </Layout>
    );
}
