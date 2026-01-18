import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { TaskCalendar } from "@/components/TaskCalendar";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface Task {
    id: string;
    title: string;
    dueDate: string;
    priority: "HIGH" | "MEDIUM" | "LOW";
    status: string;
    assignee?: string;
}

export function Calendar() {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        try {
            const token = localStorage.getItem("token");

            // Try to fetch from API
            const { data } = await axios.get(`${API_BASE_URL}/employees`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            // Extract all tasks from all employees
            const allTasks: Task[] = [];
            data.employees?.forEach((emp: any) => {
                emp.tasks?.forEach((task: any) => {
                    if (task.dueDate && !task.isDeleted) {
                        allTasks.push({
                            id: task.id,
                            title: task.title,
                            dueDate: task.dueDate,
                            priority: task.priority || "MEDIUM",
                            status: task.status || "TODO",
                            assignee: emp.name,
                        });
                    }
                });
            });

            setTasks(allTasks);
        } catch (err) {
            console.error("Failed to fetch tasks, using demo data", err);

            // Demo tasks for frontend-only mode
            const demoTasks: Task[] = generateDemoTasks();
            setTasks(demoTasks);
        } finally {
            setLoading(false);
        }
    };

    const generateDemoTasks = (): Task[] => {
        const today = new Date();
        const tasks: Task[] = [];

        // Create some demo tasks for the current month
        for (let i = 0; i < 15; i++) {
            const dueDate = new Date(today);
            dueDate.setDate(today.getDate() + Math.floor(Math.random() * 30) - 10);

            const priorities: ("HIGH" | "MEDIUM" | "LOW")[] = ["HIGH", "MEDIUM", "LOW"];
            const statuses = ["TODO", "WORKING", "DONE"];

            tasks.push({
                id: `demo-${i}`,
                title: [
                    "Complete UI Design",
                    "Review Code Changes",
                    "Update Documentation",
                    "Fix Critical Bug",
                    "Deploy to Production",
                    "Client Meeting",
                    "Team Standup",
                    "Performance Review",
                    "Security Audit",
                    "Database Optimization"
                ][i % 10],
                dueDate: dueDate.toISOString().split('T')[0],
                priority: priorities[Math.floor(Math.random() * 3)],
                status: statuses[Math.floor(Math.random() * 3)],
                assignee: ["Alice", "Bob", "Charlie", "Diana"][Math.floor(Math.random() * 4)],
            });
        }

        return tasks;
    };

    return (
        <Layout>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between flex-wrap gap-4">
                    <div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                            Task Calendar
                        </h1>
                        <p className="text-gray-500 mt-1">
                            Visualize your team's task deadlines and holidays at a glance
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-sm">
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-yellow-50 rounded-lg border border-yellow-200">
                            <div className="w-4 h-4 rounded bg-yellow-100 border-2 border-yellow-400"></div>
                            <span className="text-gray-700 font-medium">Weekend</span>
                        </div>
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-red-50 rounded-lg border border-red-200">
                            <div className="w-4 h-4 rounded bg-gradient-to-br from-red-200 to-red-300 border-2 border-red-500"></div>
                            <span className="text-gray-700 font-medium">Holiday</span>
                        </div>
                        <div className="h-6 w-px bg-gray-300"></div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-red-500"></div>
                            <span className="text-gray-600">High</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                            <span className="text-gray-600">Medium</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-green-500"></div>
                            <span className="text-gray-600">Low</span>
                        </div>
                    </div>
                </div>
                {/* Calendar */}
                {loading ? (
                    <div className="flex items-center justify-center h-96">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
                    </div>
                ) : (
                    <TaskCalendar tasks={tasks} />
                )}
            </div>
        </Layout>
    );
}
