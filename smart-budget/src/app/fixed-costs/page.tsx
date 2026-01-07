"use client";

import { useAuth } from "@/context/AuthContext";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    collection,
    query,
    onSnapshot,
    addDoc,
    deleteDoc,
    doc,
    updateDoc
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { RecurringExpense } from "@/types";
import { ArrowLeft, Plus, Trash2, CalendarClock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function FixedCostsPage() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const [expenses, setExpenses] = useState<RecurringExpense[]>([]);
    const [isAdding, setIsAdding] = useState(false);
    const [newExpense, setNewExpense] = useState({ name: "", amount: "", dueDay: "" });

    useEffect(() => {
        if (!loading && !user) router.push("/");
    }, [user, loading, router]);

    // Request Notification Permission
    useEffect(() => {
        if ("Notification" in window && Notification.permission !== "granted") {
            Notification.requestPermission();
        }
    }, []);

    useEffect(() => {
        if (!user) return;
        const q = query(collection(db, `users/${user.uid}/recurring_expenses`));
        const unsub = onSnapshot(q, (snapshot) => {
            const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as RecurringExpense));
            setExpenses(data);

            // Check for notifications
            if ("Notification" in window && Notification.permission === "granted") {
                const today = new Date().getDate();
                data.forEach(exp => {
                    if (exp.dueDay === today) {
                        new Notification(`ครบกำหนดจ่าย: ${exp.name}`, {
                            body: `ยอดชำระ ฿${exp.amount.toLocaleString()}`,
                            icon: "/icon-192x192.png" // Create this or use default
                        });
                    }
                });
            }
        });
        return () => unsub();
    }, [user]);

    const handleAdd = async () => {
        if (!user || !newExpense.name || !newExpense.amount || !newExpense.dueDay) return;
        await addDoc(collection(db, `users/${user.uid}/recurring_expenses`), {
            name: newExpense.name,
            amount: parseFloat(newExpense.amount),
            dueDay: parseInt(newExpense.dueDay),
            isActive: true
        });
        setNewExpense({ name: "", amount: "", dueDay: "" });
        setIsAdding(false);
    };

    const handleDelete = async (id: string) => {
        if (!user) return;
        if (confirm("ต้องการลบรายการนี้ใช่ไหม?")) {
            await deleteDoc(doc(db, `users/${user.uid}/recurring_expenses`, id));
        }
    };

    const getDaysUntilDue = (dueDay: number) => {
        const today = new Date().getDate();
        if (dueDay >= today) return dueDay - today;
        const now = new Date();
        const daysInThisMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
        return (daysInThisMonth - today) + dueDay;
    };

    if (loading || !user) return <div className="min-h-screen bg-[#F8F9FD]" />;

    return (
        <div className="min-h-screen bg-[#F8F9FD] dark:bg-slate-900 pb-20 font-sans text-slate-900 dark:text-white">
            {/* Header */}
            <div className="px-6 pt-8 pb-4 flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-white shadow-sm hover:bg-gray-100">
                    <ArrowLeft className="w-5 h-5 text-gray-600" />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold">ค่าใช้จ่ายประจำ</h1>
                    <p className="text-sm text-gray-500">จัดการบิลที่ต้องจ่ายทุกเดือน</p>
                </div>
            </div>

            <main className="px-4 pb-6 max-w-md mx-auto space-y-6">

                {/* Add New Section */}
                <AnimatePresence>
                    {isAdding ? (
                        <motion.div
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] shadow-lg border border-gray-100 dark:border-slate-700"
                        >
                            <h3 className="font-bold text-lg mb-4">เพิ่มรายการใหม่</h3>

                            {/* Popular Presets */}
                            <div className="flex gap-2 overflow-x-auto pb-2 mb-2 no-scrollbar">
                                {[
                                    { name: "Netflix", price: 169, icon: "🎬" },
                                    { name: "YouTube Premium", price: 159, icon: "▶️" },
                                    { name: "Spotify", price: 129, icon: "🎵" },
                                    { name: "iCloud", price: 35, icon: "☁️" },
                                    { name: "ค่าเน็ต", price: 0, icon: "🌐" }
                                ].map((p) => (
                                    <button
                                        key={p.name}
                                        onClick={() => setNewExpense({ ...newExpense, name: p.name, amount: p.price > 0 ? p.price.toString() : "" })}
                                        className="shrink-0 px-3 py-1.5 bg-gray-100 dark:bg-slate-700/50 rounded-full text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-emerald-50 hover:text-emerald-600 transition-colors"
                                    >
                                        {p.icon} {p.name}
                                    </button>
                                ))}
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 ml-2">ชื่อรายการ</label>
                                    <input
                                        placeholder="เช่น ค่า Netflix, ค่าหอ"
                                        className="w-full p-4 rounded-2xl bg-gray-50 dark:bg-slate-700/50 outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-medium"
                                        value={newExpense.name}
                                        onChange={e => setNewExpense({ ...newExpense, name: e.target.value })}
                                        autoFocus
                                    />
                                </div>
                                <div className="flex gap-4">
                                    <div className="flex-1">
                                        <label className="text-xs font-semibold text-gray-500 ml-2">จำนวนเงิน</label>
                                        <input
                                            type="number"
                                            placeholder="0.00"
                                            className="w-full p-4 rounded-2xl bg-gray-50 dark:bg-slate-700/50 outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-bold text-lg"
                                            value={newExpense.amount}
                                            onChange={e => setNewExpense({ ...newExpense, amount: e.target.value })}
                                        />
                                    </div>
                                    <div className="w-1/3">
                                        <label className="text-xs font-semibold text-gray-500 ml-2">ทุกวันที่</label>
                                        <input
                                            type="number"
                                            placeholder="1-31"
                                            max={31}
                                            min={1}
                                            className="w-full p-4 rounded-2xl bg-gray-50 dark:bg-slate-700/50 outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-bold text-center"
                                            value={newExpense.dueDay}
                                            onChange={e => setNewExpense({ ...newExpense, dueDay: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <p className="text-xs text-center text-gray-400">
                                    🔔 จะมีการแจ้งเตือนเมื่อถึงวันครบกำหนดจ่าย
                                </p>
                                <div className="flex gap-3 pt-2">
                                    <Button variant="ghost" className="flex-1 rounded-xl h-12" onClick={() => setIsAdding(false)}>ยกเลิก</Button>
                                    <Button className="flex-1 rounded-xl h-12 bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/30" onClick={handleAdd}>บันทึก</Button>
                                </div>
                            </div>
                        </motion.div>
                    ) : (
                        <Button
                            variant="outline"
                            className="w-full h-16 rounded-[2rem] border-2 border-dashed border-gray-200 dark:border-slate-700 hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/10 text-gray-500 hover:text-emerald-600 transition-all group"
                            onClick={() => setIsAdding(true)}
                        >
                            <div className="w-8 h-8 rounded-full bg-gray-100 group-hover:bg-emerald-100 flex items-center justify-center mr-3 transition-colors">
                                <Plus className="w-5 h-5 text-gray-500 group-hover:text-emerald-600" />
                            </div>
                            <span className="font-semibold">เพิ่มค่าใช้จ่ายประจำ</span>
                        </Button>
                    )}
                </AnimatePresence>

                {/* Expense List */}
                <div className="space-y-4">
                    {expenses.sort((a, b) => a.dueDay - b.dueDay).map((expense) => {
                        const daysLeft = getDaysUntilDue(expense.dueDay);
                        const isUrgent = daysLeft <= 3;
                        const isToday = daysLeft === 0;

                        return (
                            <div
                                key={expense.id}
                                className={`
                                    relative p-5 rounded-[2rem] bg-white dark:bg-slate-800 shadow-sm border border-gray-100 dark:border-slate-700 flex items-center justify-between group overflow-hidden
                                    ${isToday ? "ring-2 ring-emerald-500 ring-offset-2 dark:ring-offset-slate-900" : ""}
                                `}
                            >
                                <div className="flex items-center gap-5 relative z-10">
                                    <div className={`
                                        w-14 h-14 rounded-2xl flex flex-col items-center justify-center shadow-inner
                                        ${isUrgent ? 'bg-red-50 text-red-500' : 'bg-blue-50 text-blue-500'}
                                    `}>
                                        <span className="text-[10px] font-bold uppercase tracking-wider opacity-60">Every</span>
                                        <span className="text-2xl font-black leading-none">{expense.dueDay}</span>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-lg text-slate-800 dark:text-white">{expense.name}</h4>
                                        <p className={`text-xs font-semibold px-2 py-0.5 rounded-full w-fit ${isUrgent ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-500'}`}>
                                            {isToday ? 'ต้องจ่ายวันนี้!' : `อีก ${daysLeft} วัน`}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex flex-col items-end gap-1 relative z-10">
                                    <span className="font-bold text-lg dark:text-white">฿{expense.amount.toLocaleString()}</span>
                                    <button
                                        onClick={() => handleDelete(expense.id)}
                                        className="p-2 -mr-2 text-gray-300 hover:text-red-500 transition-colors"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </main>
        </div>
    );
}
