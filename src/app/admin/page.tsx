"use client";

import { useEffect, useState } from "react";
import { useAuth, User } from "@/context/AuthContext";
import { taskStore, Task } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle2, Clock, BarChart3, LogOut, Plus, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export default function AdminDashboard() {
    const { user, logout } = useAuth();
    const router = useRouter();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [users, setUsers] = useState<User[]>([]);

    // Create Manager State
    const [showManagerForm, setShowManagerForm] = useState(false);
    const [newManager, setNewManager] = useState({ name: '', email: '', password: '' });
    const [error, setError] = useState("");

    useEffect(() => {
        if (!user || user.role !== 'admin') {
            router.push('/');
            return;
        }
        refreshData();
    }, [user, router]);

    const refreshData = () => {
        setTasks(taskStore.getTasks());
        setUsers(taskStore.getUsers());
    };

    const handleCreateManager = (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        try {
            taskStore.addUser({
                id: `man-${Date.now()}`,
                name: newManager.name,
                email: newManager.email,
                password: newManager.password,
                role: 'manager',
                managerId: user!.id
            });
            setShowManagerForm(false);
            setNewManager({ name: '', email: '', password: '' });
            refreshData();
        } catch (err: any) {
            setError(err.message || "Failed to create manager");
        }
    };

    const stats = {
        total: tasks.length,
        completed: tasks.filter(t => t.status === 'completed').length,
        pending: tasks.filter(t => t.status === 'pending').length,
        submitted: tasks.filter(t => t.status === 'submitted').length,
    };

    const managers = users.filter(u => u.role === 'manager');

    if (!user) return null;

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-8">
            <div className="max-w-7xl mx-auto space-y-8">

                {/* Header */}
                <div className="flex justify-between items-center bg-card p-6 rounded-xl border border-border shadow-sm">
                    <div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
                            Admin Dashboard
                        </h1>
                        <p className="text-muted-foreground mt-1">
                            Welcome back, {user.name}
                        </p>
                    </div>
                    <Button variant="outline" onClick={logout} className="gap-2">
                        <LogOut size={16} /> Logout
                    </Button>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="bg-gradient-to-br from-blue-500/10 to-transparent border-blue-500/20">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-blue-500">Total Tasks</CardTitle>
                            <BarChart3 className="h-4 w-4 text-blue-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-4xl font-bold">{stats.total}</div>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-emerald-500/10 to-transparent border-emerald-500/20">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-emerald-500">Managers</CardTitle>
                            <UserPlus className="h-4 w-4 text-emerald-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-4xl font-bold">{managers.length}</div>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-amber-500/10 to-transparent border-amber-500/20">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-amber-500">Total Employees</CardTitle>
                            <Clock className="h-4 w-4 text-amber-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-4xl font-bold">{users.filter(u => u.role === 'employee').length}</div>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                    {/* Manager Management Section */}
                    <div className="space-y-6">
                        <div className="flex justify-between items-center">
                            <h2 className="text-xl font-semibold">Managers</h2>
                            <Button onClick={() => setShowManagerForm(!showManagerForm)} size="sm" className="gap-2">
                                <Plus size={16} /> Add Manager
                            </Button>
                        </div>

                        {showManagerForm && (
                            <Card className="border-primary/50 animate-in fade-in slide-in-from-top-4">
                                <CardHeader>
                                    <CardTitle className="text-base">New Manager</CardTitle>
                                </CardHeader>
                                <form onSubmit={handleCreateManager}>
                                    <CardContent className="space-y-3">
                                        {error && <p className="text-xs text-destructive">{error}</p>}
                                        <div className="space-y-1">
                                            <Label htmlFor="m-name">Name</Label>
                                            <Input id="m-name" value={newManager.name} onChange={e => setNewManager({ ...newManager, name: e.target.value })} required />
                                        </div>
                                        <div className="space-y-1">
                                            <Label htmlFor="m-email">Email</Label>
                                            <Input id="m-email" type="email" value={newManager.email} onChange={e => setNewManager({ ...newManager, email: e.target.value })} required />
                                        </div>
                                        <div className="space-y-1">
                                            <Label htmlFor="m-pass">Password</Label>
                                            <Input id="m-pass" type="password" value={newManager.password} onChange={e => setNewManager({ ...newManager, password: e.target.value })} required />
                                        </div>
                                    </CardContent>
                                    <CardFooter className="justify-end gap-2 pt-0 h-14">
                                        <Button type="button" variant="ghost" size="sm" onClick={() => setShowManagerForm(false)}>Cancel</Button>
                                        <Button type="submit" size="sm">Create</Button>
                                    </CardFooter>
                                </form>
                            </Card>
                        )}

                        <div className="space-y-3">
                            {managers.length === 0 ? (
                                <p className="text-muted-foreground text-sm italic">No managers created yet.</p>
                            ) : (
                                managers.map(m => (
                                    <div key={m.id} className="flex justify-between items-center p-3 rounded-lg border bg-card/50">
                                        <div>
                                            <div className="font-medium">{m.name}</div>
                                            <div className="text-xs text-muted-foreground">{m.email}</div>
                                        </div>
                                        <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">Manager</span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Reports Section */}
                    <div className="space-y-6">
                        <h2 className="text-xl font-semibold">Recent Reports</h2>
                        <Card className="border-border">
                            <CardContent className="p-0">
                                <div className="divide-y divide-border">
                                    {tasks.length === 0 ? (
                                        <div className="text-center py-10 text-muted-foreground">No tasks found.</div>
                                    ) : (
                                        tasks.slice(0, 5).map((task) => (
                                            <div key={task.id} className="p-4 hover:bg-accent/50 transition-colors group">
                                                <div className="flex justify-between items-start mb-1">
                                                    <span className={cn(
                                                        "px-2 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wide",
                                                        task.status === 'completed' ? "bg-emerald-500/10 text-emerald-500" :
                                                            task.status === 'submitted' ? "bg-blue-500/10 text-blue-500" :
                                                                "bg-amber-500/10 text-amber-500"
                                                    )}>
                                                        {task.status}
                                                    </span>
                                                    <span className="text-xs text-muted-foreground">
                                                        {new Date(task.date).toLocaleDateString()}
                                                    </span>
                                                </div>
                                                <h4 className="font-medium text-sm">{task.title}</h4>
                                                <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                                                    <span>To: {task.assignedToName}</span>
                                                    <span>By: {task.assignedByName}</span>
                                                </div>

                                                <div className="mt-3 flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={() => {
                                                            try {
                                                                taskStore.deleteTask(task.id);
                                                                refreshData();
                                                            } catch (e: any) {
                                                                alert(e.message);
                                                            }
                                                        }}
                                                        className="text-[10px] text-red-500 hover:text-red-600 hover:underline"
                                                    >
                                                        Delete Record
                                                    </button>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                </div>
            </div>
        </div>
    );
}
