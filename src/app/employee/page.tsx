"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { taskStore, Task } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogOut, Send, CheckCircle2, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export default function EmployeeDashboard() {
    const { user, logout } = useAuth();
    const router = useRouter();
    const [tasks, setTasks] = useState<Task[]>([]);

    // Report State
    const [activeTask, setActiveTask] = useState<string | null>(null);
    const [reportText, setReportText] = useState("");

    useEffect(() => {
        if (!user || user.role !== 'employee') {
            router.push('/');
            return;
        }
        const allTasks = taskStore.getTasks();
        // Filter tasks assigned to this employee
        setTasks(allTasks.filter(t => t.assignedTo === user.id));
    }, [user, router]);

    const handleSubmitReport = (taskId: string) => {
        if (!reportText.trim()) return;

        const updatedTasks = taskStore.updateTask(taskId, {
            status: 'submitted',
            report: reportText
        });

        // Refresh local list
        setTasks(updatedTasks.filter(t => t.assignedTo === user!.id));
        setActiveTask(null);
        setReportText("");
    };

    if (!user) return null;

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-8">
            <div className="max-w-4xl mx-auto space-y-8">

                <div className="flex justify-between items-center bg-card p-6 rounded-xl border border-border shadow-sm">
                    <div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-emerald-600 bg-clip-text text-transparent">
                            My Tasks
                        </h1>
                        <p className="text-muted-foreground mt-1">
                            Submit your daily reports here
                        </p>
                    </div>
                    <Button variant="outline" onClick={logout} className="gap-2">
                        <LogOut size={16} /> Logout
                    </Button>
                </div>

                <div className="space-y-6">
                    <h2 className="text-xl font-semibold flex items-center gap-2">
                        <AlertCircle size={20} className="text-amber-500" /> Pending Tasks
                    </h2>

                    {tasks.filter(t => t.status === 'pending').length === 0 ? (
                        <div className="text-center py-8 bg-card/50 rounded-lg border border-dashed text-muted-foreground">
                            🎉 No pending tasks! You're all caught up.
                        </div>
                    ) : (
                        tasks.filter(t => t.status === 'pending').map(task => (
                            <Card key={task.id} className="border-l-4 border-l-amber-500">
                                <CardHeader>
                                    <CardTitle className="flex justify-between">
                                        {task.title}
                                        <span className="text-xs font-normal text-muted-foreground bg-muted px-2 py-1 rounded">
                                            Assigned {new Date(task.date).toLocaleDateString()}
                                        </span>
                                    </CardTitle>
                                    <CardDescription className="pt-2">
                                        {task.description}
                                    </CardDescription>
                                    <div className="text-xs text-muted-foreground mt-1">
                                        Assigned by: {task.assignedByName}
                                    </div>
                                </CardHeader>
                                <CardFooter>
                                    {activeTask === task.id ? (
                                        <div className="w-full space-y-3 animate-in fade-in zoom-in-95 duration-200">
                                            <Label htmlFor={`report-${task.id}`} className="text-primary font-semibold">
                                                Daily Report Content
                                            </Label>
                                            <textarea
                                                id={`report-${task.id}`}
                                                className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                                placeholder="Describe the work done..."
                                                value={reportText}
                                                onChange={(e) => setReportText(e.target.value)}
                                            />
                                            <div className="flex justify-end gap-2">
                                                <Button variant="ghost" onClick={() => setActiveTask(null)}>Cancel</Button>
                                                <Button onClick={() => handleSubmitReport(task.id)} className="gap-2">
                                                    <Send size={14} /> Submit Report
                                                </Button>
                                            </div>
                                        </div>
                                    ) : (
                                        <Button onClick={() => setActiveTask(task.id)} className="w-full sm:w-auto">
                                            Submit Report
                                        </Button>
                                    )}
                                </CardFooter>
                            </Card>
                        ))
                    )}

                    <div className="border-t border-border my-8" />

                    <h2 className="text-xl font-semibold flex items-center gap-2 text-muted-foreground">
                        <CheckCircle2 size={20} className="text-emerald-500" /> Completed & Submitted
                    </h2>

                    <div className="opacity-75 hover:opacity-100 transition-opacity space-y-4">
                        {tasks.filter(t => t.status === 'completed' || t.status === 'submitted').map(task => (
                            <Card key={task.id} className={cn("bg-muted/30 border-l-4", task.status === 'completed' ? "border-l-emerald-500" : "border-l-blue-500")}>
                                <CardHeader>
                                    <CardTitle className="text-lg flex justify-between">
                                        {task.title}
                                        {task.status === 'submitted' && <span className="text-xs bg-blue-500/10 text-blue-500 px-2 py-1 rounded">Waiting Approval</span>}
                                        {task.status === 'completed' && <span className="text-xs bg-emerald-500/10 text-emerald-500 px-2 py-1 rounded">Approved</span>}
                                    </CardTitle>
                                    <CardDescription>{task.description}</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="bg-background/50 p-3 rounded border text-sm">
                                        <span className="font-semibold text-xs mb-1 block uppercase text-muted-foreground">YOUR REPORT:</span>
                                        {task.report}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                </div>
            </div>
        </div>
    );
}
