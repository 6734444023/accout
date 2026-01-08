"use client";

import { useAuth } from "@/context/AuthContext";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    collection,
    doc,
    onSnapshot,
    query,
    orderBy,
    where,
    Timestamp
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Button } from "@/components/ui/Button";
import { Plus, LogOut, ChevronRight, PiggyBank } from "lucide-react"; // ใช้ Icon น้อยลง เน้น Emoji
import { UserProfile, Transaction, RecurringExpense } from "@/types";
import { AddTransactionModal } from "@/components/AddTransactionModal";
import { EditBudgetModal } from "@/components/EditBudgetModal";
import Link from "next/link";
import Image from "next/image";
import clsx from "clsx";

// Helper function สำหรับเลือกสีและไอคอนตามหมวดหมู่ (Dime Style)
const getCategoryStyle = (category: string, type: string) => {
    if (type === "income") return { bg: "bg-emerald-100", text: "text-emerald-600", icon: "💰" };

    switch (category) {
        case "food": return { bg: "bg-orange-100", text: "text-orange-600", icon: "🍜" };
        case "transport": return { bg: "bg-blue-100", text: "text-blue-600", icon: "🚝" };
        case "shopping": return { bg: "bg-pink-100", text: "text-pink-600", icon: "🛍️" };
        case "entertainment": return { bg: "bg-purple-100", text: "text-purple-600", icon: "🍿" };
        case "bill": return { bg: "bg-yellow-100", text: "text-yellow-600", icon: "🧾" };
        default: return { bg: "bg-gray-100", text: "text-gray-600", icon: "✨" };
    }
};

export default function DashboardPage() {
    const { user, signOut, loading } = useAuth();
    const router = useRouter();

    const [userData, setUserData] = useState<UserProfile | null>(null);
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [recurringExpenses, setRecurringExpenses] = useState<RecurringExpense[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditBudgetOpen, setIsEditBudgetOpen] = useState(false);

    const [dailyBudget, setDailyBudget] = useState(0);
    const [monthProgress, setMonthProgress] = useState(0);
    const [daysRemaining, setDaysRemaining] = useState(0);

    // Request Notification Permission on Dashboard Load
    useEffect(() => {
        if ("Notification" in window && Notification.permission !== "granted") {
            Notification.requestPermission();
        }
    }, []);

    // ... (Keep existing useEffect logic mostly the same) ...
    useEffect(() => {
        if (!loading && !user) router.push("/");
    }, [user, loading, router]);

    useEffect(() => {
        if (!user) return;
        const userUnsub = onSnapshot(doc(db, "users", user.uid), (doc) => {
            if (doc.exists()) setUserData(doc.data() as UserProfile);
        });
        const expensesq = query(collection(db, `users/${user.uid}/recurring_expenses`));
        const expensesUnsub = onSnapshot(expensesq, (snapshot) => {
            const expenses = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as RecurringExpense));
            setRecurringExpenses(expenses);

            // CHECK & NOTIFY: Fixed Costs Due Today
            if ("Notification" in window && Notification.permission === "granted") {
                const today = new Date().getDate();
                expenses.forEach(exp => {
                    if (exp.dueDay === today) {
                        new Notification(`📅 ถึงกำหนดจ่าย: ${exp.name}`, {
                            body: `ยอดชำระ ฿${exp.amount.toLocaleString()}`,
                            icon: "/icon-192x192.png"
                        });
                    }
                });
            }
        });
        return () => { userUnsub(); expensesUnsub(); };
    }, [user]);

    useEffect(() => {
        if (!user || !userData) return;
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const q = query(
            collection(db, `users/${user.uid}/transactions`),
            where("createdAt", ">=", Timestamp.fromDate(startOfMonth)),
            orderBy("createdAt", "desc")
        );
        const unsubscribe = onSnapshot(q, (snapshot) => {
            setTransactions(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Transaction)));
        });
        return () => unsubscribe();
    }, [user, userData]);

    useEffect(() => {
        if (!userData) return;
        const now = new Date();
        const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
        const today = now.getDate();
        const remaining = daysInMonth - today + 1;

        setDaysRemaining(remaining);
        setMonthProgress(Math.round((today / daysInMonth) * 100));

        const totalFixedCosts = recurringExpenses.filter(e => e.isActive).reduce((sum, item) => sum + item.amount, 0);
        const totalVariableSpent = transactions.filter(t => t.type === "expense").reduce((sum, t) => sum + t.amount, 0);
        const monthlyIncome = userData.settings.monthlyIncome || 0;
        const totalIncome = transactions.filter(t => t.type === "income").reduce((sum, t) => sum + t.amount, 0);
        const netDisposable = (monthlyIncome + totalIncome) - totalFixedCosts;
        const calculatedBudget = (netDisposable - totalVariableSpent) / remaining;

        setDailyBudget(Math.floor(calculatedBudget));
    }, [userData, transactions, recurringExpenses]);

    const getUpcomingBills = () => {
        const today = new Date().getDate();
        return recurringExpenses
            .map(e => {
                let daysLeft = e.dueDay - today;
                if (daysLeft < 0) {
                    const now = new Date();
                    const daysInThisMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
                    daysLeft = (daysInThisMonth - today) + e.dueDay;
                }
                return { ...e, daysLeft };
            })
            .sort((a, b) => a.daysLeft - b.daysLeft)
            .slice(0, 3);
    };

    if (loading || !user) return <div className="min-h-screen flex items-center justify-center bg-[#F2F4F7]"></div>;

    return (
        <div className="min-h-screen bg-[#F2F4F7] dark:bg-slate-900 pb-24 font-sans text-slate-900">
            <AddTransactionModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />

            {userData && (
                <EditBudgetModal
                    isOpen={isEditBudgetOpen}
                    onClose={() => setIsEditBudgetOpen(false)}
                    currentIncome={userData.settings.monthlyIncome}
                />
            )}

            {/* Header: Minimal & Clean */}
            <header className="px-6 pt-12 pb-4 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white p-0.5 shadow-sm">
                        <div className="w-full h-full rounded-full bg-gray-200 overflow-hidden relative">
                            {user.photoURL ? (
                                <Image src={user.photoURL} alt="User" fill className="object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-emerald-100 text-emerald-600 font-bold">{user.displayName?.[0]}</div>
                            )}
                        </div>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500 font-medium">Account</p>
                        <p className="text-sm font-bold text-slate-800">{user.displayName}</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Link href="/savings">
                        <Button variant="ghost" size="icon" className="rounded-full bg-white shadow-sm hover:bg-gray-50 text-gray-400 w-10 h-10">
                            <PiggyBank className="w-5 h-5 text-purple-500" />
                        </Button>
                    </Link>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => signOut()}
                        className="rounded-full bg-white shadow-sm hover:bg-gray-50 text-red-500 w-10 h-10"
                    >
                        <LogOut className="w-5 h-5" />
                    </Button>
                </div>
            </header>

            <main className="px-5 space-y-6 max-w-md mx-auto">

                {/* Hero Card: Dime Green Gradient */}
                <div
                    onClick={() => setIsEditBudgetOpen(true)}
                    className="relative overflow-hidden bg-gradient-to-br from-[#00C48C] to-[#00A676] rounded-[2.5rem] shadow-lg shadow-emerald-500/20 text-white p-8 cursor-pointer active:scale-[0.98] transition-transform"
                >
                    {/* Decorative Circles */}
                    <div className="absolute top-[-20%] right-[-10%] w-40 h-40 bg-white/10 rounded-full blur-2xl" />
                    <div className="absolute bottom-[-10%] left-[-10%] w-32 h-32 bg-black/5 rounded-full blur-2xl" />

                    <div className="relative z-10 flex flex-col items-center justify-center space-y-2">
                        <span className="bg-white/20 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide text-emerald-50">
                            งบรายวัน • เหลือ {daysRemaining} วัน
                        </span>
                        <div className="flex items-baseline gap-1">
                            <span className="text-5xl font-bold tracking-tight">
                                ฿{dailyBudget.toLocaleString()}
                            </span>
                        </div>
                        {/* Progress Bar styled as a thin line */}
                        <div className="w-3/4 h-1.5 bg-black/10 rounded-full mt-4 overflow-hidden">
                            <div
                                className="h-full bg-white/90 rounded-full shadow-[0_0_10px_rgba(255,255,255,0.5)]"
                                style={{ width: `${monthProgress}%` }}
                            />
                        </div>
                    </div>
                </div>

                {/* Upcoming Bills: Horizontal Scroll or Stack */}
                {/* Upcoming Bills Section */}
                <div className="space-y-3">
                    <div className="flex justify-between items-end px-2">
                        <h3 className="font-bold text-lg text-slate-800">จ่ายเร็วๆ นี้</h3>
                        <Link href="/fixed-costs" className="text-emerald-600 text-xs font-bold flex items-center">
                            จัดการ <ChevronRight className="w-3 h-3" />
                        </Link>
                    </div>

                    {recurringExpenses.length > 0 ? (
                        <div className="flex gap-3 overflow-x-auto pb-4 -mx-5 px-5 no-scrollbar snap-x">
                            {getUpcomingBills().map(bill => (
                                <div key={bill.id} className="snap-center shrink-0 w-40 bg-white p-4 rounded-[1.5rem] shadow-sm border border-gray-100 flex flex-col justify-between h-32 relative overflow-hidden">
                                    <div className={`absolute top-0 left-0 w-full h-1 ${bill.daysLeft <= 3 ? 'bg-red-400' : 'bg-emerald-400'}`} />
                                    <div>
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="text-2xl">🧾</span>
                                            <span className={clsx("text-[10px] font-bold px-2 py-1 rounded-full", bill.daysLeft <= 3 ? "bg-red-50 text-red-500" : "bg-gray-100 text-gray-500")}>
                                                {bill.daysLeft === 0 ? "วันนี้" : `${bill.daysLeft} วัน`}
                                            </span>
                                        </div>
                                        <p className="font-semibold text-sm truncate text-slate-700">{bill.name}</p>
                                    </div>
                                    <p className="font-bold text-slate-900">฿{bill.amount.toLocaleString()}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <Link href="/fixed-costs">
                            <div className="w-full bg-white border border-dashed border-gray-300 rounded-[1.5rem] p-6 flex flex-col items-center justify-center text-center gap-2 cursor-pointer hover:bg-gray-50 transition-colors">
                                <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                                    <Plus className="w-5 h-5" />
                                </div>
                                <p className="text-sm font-medium text-gray-500">เพิ่มค่าใช้จ่ายประจำ</p>
                                <p className="text-xs text-gray-400">Netflix, ค่าหอ, ค่าเน็ต</p>
                            </div>
                        </Link>
                    )}
                </div>

                {/* Daily Transactions Grouped */}
                <div className="space-y-6 pb-4">
                    <div className="flex justify-between items-center px-2">
                        <h3 className="font-bold text-lg text-slate-800">รายการแต่ละวัน</h3>
                        <span className="text-xs text-gray-400 font-medium">เดือนนี้</span>
                    </div>

                    {transactions.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-40 text-center space-y-2 opacity-50 bg-white rounded-[2rem] p-6 border border-gray-100">
                            <span className="text-4xl grayscale">💸</span>
                            <p className="text-sm text-gray-400">ยังไม่มีรายการใช้จ่าย</p>
                        </div>
                    ) : (
                        (() => {
                            // Calculate Daily Breakdowns
                            if (!userData) return null;

                            const now = new Date();
                            const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
                            const totalFixedCosts = recurringExpenses.filter(e => e.isActive).reduce((sum, item) => sum + item.amount, 0);
                            const monthlyIncome = userData.settings.monthlyIncome || 0;
                            // Income is usually fixed per month in settings, but if there are income transactions, should they be added? 
                            // The original logic included income transactions in 'netDisposable'.
                            // Let's stick to the main logic: Net Disposable = (MonthlyIncome + ExtraIncome) - FixedCosts
                            // BUT, strictly speaking, `transactions` only contains CURRENT MONTH transactions.

                            // 1. Sort transactions ascending for calculation
                            const sortedTx = [...transactions].sort((a, b) => a.createdAt.toMillis() - b.createdAt.toMillis());

                            // 2. Prepare daily buckets
                            const dailyStats: { date: number, budget: number, spent: number, items: Transaction[], income: number }[] = [];

                            // Initial Pool
                            let currentPool = monthlyIncome - totalFixedCosts;
                            // Note: We need to handle 'income' transactions differently if they add to the pool DYNAMICALLY.
                            // For simplicity: Add ALL income to the pool initially? Or day by day?
                            // Usually budgets are planned on expected income. 
                            // Let's assume income transactions add to the pool immediately when they happen.

                            // Pre-calculate extra income up to start of month? No, `transactions` is current month.

                            // Iterate days from 1 to Today (or last transaction day?)
                            // Better: Iterate 1 to Today.
                            const todayDate = now.getDate();
                            const currentMonth = now.getMonth();
                            const currentYear = now.getFullYear();

                            let runningPool = currentPool;

                            // Loop through all days of the month up to today (or end of month if viewing history? context suggests 'Dashboard' = up to now)
                            // Actually, let's show all days that have passed or have transactions.
                            for (let day = 1; day <= todayDate; day++) {
                                const daysRem = daysInMonth - day + 1;

                                // Transactions for this day
                                const dailyTxs = sortedTx.filter(t => {
                                    const d = t.createdAt.toDate();
                                    return d.getDate() === day && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
                                });

                                const dailyIncome = dailyTxs.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
                                const dailyExpense = dailyTxs.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

                                // Add outcome of income to pool? 
                                // If I receive money today, does it increase TODAY's budget or spread over remaining?
                                // "Increase pool" -> Spread over remaining 
                                runningPool += dailyIncome;

                                // Calculate Budget for TODAY
                                const dailyLimit = runningPool / daysRem;

                                dailyStats.push({
                                    date: day,
                                    budget: dailyLimit,
                                    spent: dailyExpense,
                                    items: dailyTxs,
                                    income: dailyIncome
                                });

                                // Deduct expense from pool for next day
                                runningPool -= dailyExpense;
                            }

                            // Render in Reverse Order (Newest First)
                            return dailyStats.reverse().map((stat) => {
                                // Only show days with transactions OR Today?
                                // User said "List each day". Usually implies days with activity.
                                // But maybe showing Today is important even if empty.
                                if (stat.items.length === 0 && stat.date !== todayDate) return null;

                                const isOverBudget = stat.spent > stat.budget;
                                const remaining = stat.budget - stat.spent;

                                return (
                                    <div key={stat.date} className="bg-white rounded-[2rem] p-5 shadow-sm border border-gray-100 space-y-4">
                                        {/* Daily Header */}
                                        <div className="flex justify-between items-center border-b border-gray-50 pb-3">
                                            <div className="flex items-center gap-3">
                                                <div className="flex flex-col items-center justify-center bg-gray-100 rounded-xl w-12 h-12">
                                                    <span className="text-xs font-bold text-gray-500 uppercase">
                                                        {new Date(currentYear, currentMonth, stat.date).toLocaleDateString('en-US', { month: 'short' })}
                                                    </span>
                                                    <span className="text-xl font-black text-slate-800 leading-none">
                                                        {stat.date}
                                                    </span>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-gray-400 font-medium">งบวันนี้</p>
                                                    <p className="text-base font-bold text-slate-700">฿{Math.floor(stat.budget).toLocaleString()}</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-xs text-gray-400 font-medium">คงเหลือ</p>
                                                <p className={`text-base font-bold ${remaining < 0 ? 'text-red-500' : 'text-emerald-500'}`}>
                                                    {remaining >= 0 ? '+' : ''}{Math.floor(remaining).toLocaleString()}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Transaction Items */}
                                        <div className="space-y-4">
                                            {stat.items.length === 0 ? (
                                                <div className="text-center py-2 text-xs text-gray-300">ไม่มีรายการ</div>
                                            ) : (
                                                stat.items.map(t => {
                                                    const style = getCategoryStyle(t.category, t.type);
                                                    return (
                                                        <div key={t.id} className="flex items-center justify-between group">
                                                            <div className="flex items-center gap-3">
                                                                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${style.bg} ${style.text}`}>
                                                                    {style.icon}
                                                                </div>
                                                                <div className="flex flex-col">
                                                                    <span className="font-semibold text-slate-700 text-sm">{t.note || "ไม่มีชื่อรายการ"}</span>
                                                                    <span className="text-[10px] text-gray-400">
                                                                        {t.category}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                            <span className={`font-bold text-sm ${t.type === "income" ? "text-emerald-600" : "text-slate-700"}`}>
                                                                {t.type === "expense" ? "-" : "+"} {t.amount.toLocaleString()}
                                                            </span>
                                                        </div>
                                                    );
                                                })
                                            )}
                                        </div>
                                    </div>
                                );
                            });
                        })()
                    )}
                </div>

            </main>

            {/* Floating Action Button (Center Bottom) */}
            <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-40">
                <Button
                    onClick={() => setIsModalOpen(true)}
                    className="w-16 h-16 rounded-full bg-slate-900 hover:bg-black text-white shadow-xl shadow-slate-300/50 flex items-center justify-center transition-all hover:scale-110 active:scale-95"
                >
                    <Plus className="w-8 h-8" />
                </Button>
            </div>
        </div>
    );
}