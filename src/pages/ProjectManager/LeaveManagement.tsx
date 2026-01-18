import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, Clock, User, Calendar, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface LeaveRequest {
    id: string;
    employeeEmail: string;
    employeeName: string;
    leaveType: string;
    startDate: string;
    endDate: string;
    reason: string;
    days: number;
    status: "Pending" | "Approved" | "Rejected";
    appliedDate: string;
    reviewedDate?: string;
}

export function LeaveManagement() {
    const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
    const [filter, setFilter] = useState<"All" | "Pending" | "Approved" | "Rejected">("Pending");
    const { toast } = useToast();

    useEffect(() => {
        loadLeaveRequests();
    }, []);

    const loadLeaveRequests = () => {
        const requests = JSON.parse(localStorage.getItem("leaveRequests") || "[]");
        setLeaveRequests(requests);
    };

    const handleApprove = (requestId: string) => {
        const requests = [...leaveRequests];
        const index = requests.findIndex(r => r.id === requestId);

        if (index !== -1) {
            requests[index].status = "Approved";
            requests[index].reviewedDate = new Date().toISOString();

            // Update leave balance
            const request = requests[index];
            const balanceKey = `leaveBalance_${request.employeeEmail}`;
            const balance = JSON.parse(localStorage.getItem(balanceKey) || '{"sick": 12, "vacation": 20, "personal": 5}');
            const leaveTypeKey = request.leaveType.toLowerCase() as "sick" | "vacation" | "personal";
            balance[leaveTypeKey] -= request.days;
            localStorage.setItem(balanceKey, JSON.stringify(balance));

            localStorage.setItem("leaveRequests", JSON.stringify(requests));
            setLeaveRequests(requests);

            toast({
                title: "Leave Approved ✅",
                description: `${request.employeeName}'s leave request has been approved`,
            });
        }
    };

    const handleReject = (requestId: string) => {
        const requests = [...leaveRequests];
        const index = requests.findIndex(r => r.id === requestId);

        if (index !== -1) {
            requests[index].status = "Rejected";
            requests[index].reviewedDate = new Date().toISOString();

            localStorage.setItem("leaveRequests", JSON.stringify(requests));
            setLeaveRequests(requests);

            toast({
                title: "Leave Rejected ❌",
                description: `${requests[index].employeeName}'s leave request has been rejected`,
                variant: "destructive",
            });
        }
    };

    const filteredRequests = leaveRequests.filter(req =>
        filter === "All" ? true : req.status === filter
    );

    const pendingCount = leaveRequests.filter(r => r.status === "Pending").length;
    const approvedCount = leaveRequests.filter(r => r.status === "Approved").length;
    const rejectedCount = leaveRequests.filter(r => r.status === "Rejected").length;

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

    return (
        <Layout>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                            Leave Management
                        </h1>
                        <p className="text-gray-500 mt-1">
                            Review and manage employee leave requests
                        </p>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card className="border-l-4 border-l-gray-400">
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600">Total Requests</p>
                                    <p className="text-2xl font-bold">{leaveRequests.length}</p>
                                </div>
                                <FileText className="h-8 w-8 text-gray-400" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-l-4 border-l-yellow-400 cursor-pointer hover:shadow-lg transition-shadow"
                        onClick={() => setFilter("Pending")}>
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-yellow-600">Pending</p>
                                    <p className="text-2xl font-bold text-yellow-700">{pendingCount}</p>
                                </div>
                                <Clock className="h-8 w-8 text-yellow-400" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-l-4 border-l-green-400 cursor-pointer hover:shadow-lg transition-shadow"
                        onClick={() => setFilter("Approved")}>
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-green-600">Approved</p>
                                    <p className="text-2xl font-bold text-green-700">{approvedCount}</p>
                                </div>
                                <CheckCircle className="h-8 w-8 text-green-400" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-l-4 border-l-red-400 cursor-pointer hover:shadow-lg transition-shadow"
                        onClick={() => setFilter("Rejected")}>
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-red-600">Rejected</p>
                                    <p className="text-2xl font-bold text-red-700">{rejectedCount}</p>
                                </div>
                                <XCircle className="h-8 w-8 text-red-400" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters */}
                <div className="flex gap-2">
                    {["All", "Pending", "Approved", "Rejected"].map((f) => (
                        <Button
                            key={f}
                            variant={filter === f ? "default" : "outline"}
                            onClick={() => setFilter(f as any)}
                            className={filter === f ? "bg-blue-600" : ""}
                        >
                            {f}
                        </Button>
                    ))}
                </div>

                {/* Leave Requests Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Leave Requests ({filteredRequests.length})</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {filteredRequests.length === 0 ? (
                            <div className="text-center py-12 text-gray-500">
                                <FileText className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                                <p>No {filter.toLowerCase()} leave requests found</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {filteredRequests.map((request) => (
                                    <Card key={request.id} className="border-2 hover:shadow-lg transition-shadow">
                                        <CardContent className="p-4">
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="flex-1">
                                                    {/* Employee Info */}
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <User className="h-5 w-5 text-blue-600" />
                                                        <h3 className="font-bold text-lg">{request.employeeName}</h3>
                                                        {getStatusBadge(request.status)}
                                                    </div>

                                                    {/* Leave Details */}
                                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                                                        <div>
                                                            <p className="text-xs text-gray-500">Leave Type</p>
                                                            <Badge className={getLeaveTypeColor(request.leaveType)}>
                                                                {request.leaveType}
                                                            </Badge>
                                                        </div>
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

                                                    {/* Reason */}
                                                    <div className="p-3 bg-gray-50 rounded-lg">
                                                        <p className="text-xs text-gray-500 mb-1">Reason</p>
                                                        <p className="text-sm text-gray-700">{request.reason}</p>
                                                    </div>

                                                    {/* Dates */}
                                                    <div className="flex gap-4 mt-3 text-xs text-gray-500">
                                                        <span className="flex items-center gap-1">
                                                            <Calendar className="h-3 w-3" />
                                                            Applied: {new Date(request.appliedDate).toLocaleDateString()}
                                                        </span>
                                                        {request.reviewedDate && (
                                                            <span className="flex items-center gap-1">
                                                                <Calendar className="h-3 w-3" />
                                                                Reviewed: {new Date(request.reviewedDate).toLocaleDateString()}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Action Buttons */}
                                                {request.status === "Pending" && (
                                                    <div className="flex flex-col gap-2">
                                                        <Button
                                                            size="sm"
                                                            className="bg-green-600 hover:bg-green-700 text-white"
                                                            onClick={() => handleApprove(request.id)}
                                                        >
                                                            <CheckCircle className="mr-2 h-4 w-4" />
                                                            Approve
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="destructive"
                                                            onClick={() => handleReject(request.id)}
                                                        >
                                                            <XCircle className="mr-2 h-4 w-4" />
                                                            Reject
                                                        </Button>
                                                    </div>
                                                )}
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
