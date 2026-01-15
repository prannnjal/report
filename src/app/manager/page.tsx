"use client";

import { useEffect, useState } from "react";
import { useAuth, User } from "@/context/AuthContext";
import { taskStore, Task } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogOut, Plus, Users, Calendar, UserPlus, Check, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export default function ManagerDashboard() {
    const { user, logout } = useAuth();
    const router = useRouter();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [myEmployees, setMyEmployees] = useState<User[]>([]);

    // Task Form State
    const [showTaskForm, setShowTaskForm] = useState(false);
    const [newTask, setNewTask] = useState({ title: '', description: '', assignedTo: '' });

    // Employee Form State
    const [showEmpForm, setShowEmpForm] = useState(false);
    const [newEmp, setNewEmp] = useState({ name: '', email: '', password: '' });
    const [error, setError] = useState("");

    useEffect(() => {
        if (!user || user.role !== 'manager') {
            router.push('/');
            return;
        }
        refreshData();
    }, [user, router]);

    const refreshData = () => {
        // Filter tasks assigned by this manager
        const allTasks = taskStore.getTasks();
        setTasks(allTasks.filter(t => t.assignedBy === user!.id));
        // Get employees managed by this user
        setMyEmployees(taskStore.getEmployeesByManager(user!.id));
    };

    const handleCreateTask = (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !newTask.title || !newTask.assignedTo) return;

        const assignedEmp = myEmployees.find(e => e.id === newTask.assignedTo);

        const task: Task = {
            id: Math.random().toString(36).substr(2, 9),
            title: newTask.title,
            description: newTask.description,
            assignedTo: newTask.assignedTo,
            assignedToName: assignedEmp?.name || "Unknown",
            assignedBy: user.id,
            assignedByName: user.name,
            status: 'pending',
            date: new Date().toISOString(),
        };

        taskStore.addTask(task);
        refreshData();
        setShowTaskForm(false);
        setNewTask({ title: '', description: '', assignedTo: '' });
    };

    const handleCreateEmployee = (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        try {
            taskStore.addUser({
                id: `emp-${Date.now()}`,
                name: newEmp.name,
                email: newEmp.email,
                password: newEmp.password,
                role: 'employee',
                managerId: user!.id
            });
            setShowEmpForm(false);
            setNewEmp({ name: '', email: '', password: '' });
            refreshData();
        } catch (err: any) {
            setError(err.message || "Failed to create employee");
        }
    };

    const handleApproveTask = (taskId: string) => {
        taskStore.updateTask(taskId, { status: 'completed' });
        refreshData();
    };

    const handleRejectTask = (taskId: string) => {
        taskStore.updateTask(taskId, { status: 'pending' });
        refreshData();
    };

    if (!user) return null;

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-8">
            <div className="max-w-6xl mx-auto space-y-8">

                <div className="flex justify-between items-center bg-card p-6 rounded-xl border border-border shadow-sm">
                    <div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-indigo-600 bg-clip-text text-transparent">
                            Manager Portal
                        </h1>
                        <p className="text-muted-foreground mt-1">
                            Assign tasks and manage your team
                        </p>
                    </div>
                    <Button variant="outline" onClick={logout} className="gap-2">
                        <LogOut size={16} /> Logout
                    </Button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Left Column: Team Management */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* ... Team List (Same as before) ... */}
                        <div className="flex justify-between items-center">
                            <h2 className="text-xl font-semibold">My Team</h2>
                            <Button onClick={() => setShowEmpForm(!showEmpForm)} size="sm" variant="outline" className="gap-2">
                                <UserPlus size={16} /> Add
                            </Button>
                        </div>

                        {showEmpForm && (
                            <Card className="border-primary/50 animate-in fade-in zoom-in-95">
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-sm">New Employee</CardTitle>
                                </CardHeader>
                                <form onSubmit={handleCreateEmployee}>
                                    <CardContent className="space-y-3 pb-3">
                                        {error && <p className="text-xs text-destructive">{error}</p>}
                                        <div className="space-y-1">
                                            <Label htmlFor="e-name" className="text-xs">Name</Label>
                                            <Input id="e-name" className="h-8" value={newEmp.name} onChange={e => setNewEmp({ ...newEmp, name: e.target.value })} required />
                                        </div>
                                        <div className="space-y-1">
                                            <Label htmlFor="e-email" className="text-xs">Email</Label>
                                            <Input id="e-email" type="email" className="h-8" value={newEmp.email} onChange={e => setNewEmp({ ...newEmp, email: e.target.value })} required />
                                        </div>
                                        <div className="space-y-1">
                                            <Label htmlFor="e-pass" className="text-xs">Password</Label>
                                            <Input id="e-pass" type="password" className="h-8" value={newEmp.password} onChange={e => setNewEmp({ ...newEmp, password: e.target.value })} required />
                                        </div>
                                    </CardContent>
                                    <CardFooter className="justify-end gap-2 pt-0">
                                        <Button type="button" variant="ghost" size="sm" className="h-8" onClick={() => setShowEmpForm(false)}>Cancel</Button>
                                        <Button type="submit" size="sm" className="h-8">Create</Button>
                                    </CardFooter>
                                </form>
                            </Card>
                        )}

                        <div className="space-y-2">
                            {myEmployees.length === 0 ? (
                                <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-xl bg-card/30">
                                    <p className="text-sm">No employees yet.</p>
                                    <p className="text-xs mt-1">Add one to assign tasks.</p>
                                </div>
                            ) : (
                                myEmployees.map(emp => (
                                    <div key={emp.id} className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors">
                                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                                            {emp.name.charAt(0)}
                                        </div>
                                        <div className="overflow-hidden">
                                            <div className="font-medium text-sm truncate">{emp.name}</div>
                                            <div className="text-xs text-muted-foreground truncate">{emp.email}</div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Right Column: Task Management */}
                    <div className="lg:col-span-2 space-y-6">

                        {/* Pending Approval Section */}
                        {tasks.some(t => t.status === 'submitted') && (
                            <div className="space-y-4 mb-8">
                                <h2 className="text-xl font-semibold text-blue-500">Waiting For Approval</h2>
                                <div className="grid grid-cols-1 gap-4">
                                    {tasks.filter(t => t.status === 'submitted').map(task => (
                                        <Card key={task.id} className="border-l-4 border-l-blue-500 bg-blue-500/5">
                                            <CardHeader className="pb-2">
                                                <CardTitle className="text-lg">{task.title}</CardTitle>
                                                <CardDescription>Submitted by {task.assignedToName}</CardDescription>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="bg-background/80 p-3 rounded border text-sm mb-4">
                                                    <span className="font-semibold text-xs mb-1 block uppercase text-muted-foreground">REPORT:</span>
                                                    {task.report}
                                                </div>
                                                <div className="flex gap-2">
                                                    <Button size="sm" onClick={() => handleApproveTask(task.id)} className="bg-emerald-600 hover:bg-emerald-700 gap-1">
                                                        <Check size={14} /> Approve
                                                    </Button>
                                                    <Button size="sm" variant="destructive" onClick={() => handleRejectTask(task.id)} className="gap-1">
                                                        <X size={14} /> Reject
                                                    </Button>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                                <div className="border-t border-border my-6" />
                            </div>
                        )}

                        <div className="flex justify-between items-center">
                            <h2 className="text-xl font-semibold">Assigned Tasks ({tasks.length})</h2>
                            <Button onClick={() => setShowTaskForm(!showTaskForm)} className="gap-2" disabled={myEmployees.length === 0}>
                                <Plus size={16} /> Assign New Task
                            </Button>
                        </div>

                        {showTaskForm && (
                            /* No changes to Create Task Form */
                            <Card className="border-primary/50 bg-primary/5 mb-6 animate-in fade-in slide-in-from-top-4">
                                <CardHeader>
                                    <CardTitle>New Assignment</CardTitle>
                                    <CardDescription>Create a task for an employee.</CardDescription>
                                </CardHeader>
                                <form onSubmit={handleCreateTask}>
                                    <CardContent className="space-y-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="title">Task Title</Label>
                                            <Input
                                                id="title"
                                                placeholder="e.g. Update Weekly Report"
                                                value={newTask.title}
                                                onChange={e => setNewTask({ ...newTask, title: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="desc">Description</Label>
                                            <Input
                                                id="desc"
                                                placeholder="Details about the task..."
                                                value={newTask.description}
                                                onChange={e => setNewTask({ ...newTask, description: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="assignee">Assign To</Label>
                                            <select
                                                id="assignee"
                                                className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                                value={newTask.assignedTo}
                                                onChange={e => setNewTask({ ...newTask, assignedTo: e.target.value })}
                                                required
                                            >
                                                <option value="">Select Employee...</option>
                                                {myEmployees.map(emp => (
                                                    <option key={emp.id} value={emp.id}>{emp.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </CardContent>
                                    <CardFooter className="justify-end gap-2">
                                        <Button type="button" variant="ghost" onClick={() => setShowTaskForm(false)}>Cancel</Button>
                                        <Button type="submit">Assign Task</Button>
                                    </CardFooter>
                                </form>
                            </Card>
                        )}

                        <div className="grid grid-cols-1 gap-4">
                            {tasks.filter(t => t.status !== 'submitted').length === 0 && !showTaskForm ? (
                                <div className="text-center py-10 text-muted-foreground border-2 border-dashed rounded-xl">
                                    <p>No active tasks assigned.</p>
                                </div>
                            ) : (
                                tasks.filter(t => t.status !== 'submitted').map(task => (
                                    <Card key={task.id} className="hover:border-primary/50 transition-colors">
                                        <CardHeader className="pb-2">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <CardTitle className="text-lg">{task.title}</CardTitle>
                                                    <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                                                        <Users size={12} /> Assigned to <span className="text-foreground font-medium">{task.assignedToName}</span>
                                                        <span className="mx-1">•</span>
                                                        <Calendar size={12} /> {new Date(task.date).toLocaleDateString()}
                                                    </div>
                                                </div>
                                                <div className={cn(
                                                    "px-2 py-1 rounded-full text-xs font-bold",
                                                    task.status === 'completed' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'
                                                )}>
                                                    {task.status.toUpperCase()}
                                                </div>
                                            </div>
                                        </CardHeader>
                                        <CardContent>
                                            <p className="text-sm text-muted-foreground">{task.description}</p>
                                            {task.report && (
                                                <div className="mt-3 bg-muted p-3 rounded text-sm">
                                                    <span className="font-semibold text-xs text-muted-foreground uppercase">Report:</span>
                                                    <p className="mt-1">{task.report}</p>
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>
                                ))
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
