export type TaskStatus = "pending" | "submitted" | "completed";
export type UserRole = "admin" | "manager" | "employee";

export interface User {
    id: string;
    name: string;
    email: string;
    password?: string; // In real app, this would be hashed.
    role: UserRole;
    managerId?: string; // Who created/manages this user
}

export interface Task {
    id: string;
    title: string;
    description: string;
    assignedTo: string; // User ID
    assignedToName: string;
    assignedBy: string; // Manager ID
    assignedByName: string;
    status: TaskStatus;
    report?: string;
    date: string; // ISO Date
}

// Initial Data
const adminUser: User = {
    id: "admin-1",
    name: "Super Admin",
    email: "admin@chalksnboard.com",
    password: "Intern@2003",
    role: "admin"
};

const initialTasks: Task[] = [];

export const taskStore = {
    // --- USERS ---
    getUsers: (): User[] => {
        if (typeof window === 'undefined') return [adminUser];
        const stored = localStorage.getItem("daily_report_users");
        return stored ? JSON.parse(stored) : [adminUser];
    },

    addUser: (user: User) => {
        const users = taskStore.getUsers();
        // Check if email exists
        if (users.find(u => u.email === user.email)) {
            throw new Error("User with this email already exists");
        }
        const newUsers = [...users, user];
        if (typeof window !== 'undefined') {
            localStorage.setItem("daily_report_users", JSON.stringify(newUsers));
        }
        return newUsers;
    },

    validateUser: (email: string, password: string): User | undefined => {
        const users = taskStore.getUsers();
        return users.find(u => u.email === email && u.password === password);
    },

    getEmployeesByManager: (managerId: string): User[] => {
        const users = taskStore.getUsers();
        // Employees created by this manager OR valid employees if simplified
        return users.filter(u => u.role === 'employee' && u.managerId === managerId);
    },

    // --- TASKS ---
    getTasks: (): Task[] => {
        if (typeof window === 'undefined') return initialTasks;
        const stored = localStorage.getItem("daily_report_tasks");
        return stored ? JSON.parse(stored) : initialTasks;
    },

    addTask: (task: Task) => {
        const tasks = taskStore.getTasks();
        const newTasks = [task, ...tasks];
        if (typeof window !== 'undefined') {
            localStorage.setItem("daily_report_tasks", JSON.stringify(newTasks));
        }
        return newTasks;
    },

    updateTask: (taskId: string, updates: Partial<Task>) => {
        const tasks = taskStore.getTasks();
        const newTasks = tasks.map(t => t.id === taskId ? { ...t, ...updates } : t);
        if (typeof window !== 'undefined') {
            localStorage.setItem("daily_report_tasks", JSON.stringify(newTasks));
        }
        return newTasks;
    },

    deleteTask: (taskId: string) => {
        const tasks = taskStore.getTasks();
        const task = tasks.find(t => t.id === taskId);

        if (!task) throw new Error("Task not found");

        const taskDate = new Date(task.date);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - taskDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays < 60) {
            throw new Error(`Policy Violation: This task is only ${diffDays} days old. Records cannot be deleted for 60 days.`);
        }

        const filtered = tasks.filter(t => t.id !== taskId);
        if (typeof window !== 'undefined') {
            localStorage.setItem("daily_report_tasks", JSON.stringify(filtered));
        }
        return filtered;
    }
};
