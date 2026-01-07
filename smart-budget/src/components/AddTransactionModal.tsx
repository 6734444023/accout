"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { X, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";

interface Props {
    isOpen: boolean;
    onClose: () => void;
}

const CATEGORIES = [
    { id: "food", label: "อาหาร", icon: "🍔" },
    { id: "transport", label: "เดินทาง", icon: "🚕" },
    { id: "shopping", label: "ช้อปปิ้ง", icon: "🛍️" },
    { id: "entertainment", label: "บันเทิง", icon: "🎬" },
    { id: "bill", label: "บิล/ค่าน้ำไฟ", icon: "🧾" },
    { id: "other", label: "อื่นๆ", icon: "📝" },
];

export function AddTransactionModal({ isOpen, onClose }: Props) {
    const { user } = useAuth();
    const [type, setType] = useState<"expense" | "income">("expense");
    const [amount, setAmount] = useState("");
    const [note, setNote] = useState("");
    const [category, setCategory] = useState("food");
    const [loading, setLoading] = useState(false);

    // Reset form when opening
    useEffect(() => {
        if (isOpen) {
            setAmount("");
            setNote("");
            setCategory("food");
            setType("expense");
        }
    }, [isOpen]);

    const handleSubmit = async () => {
        if (!user || !amount) return;
        setLoading(true);
        try {
            await addDoc(collection(db, `users/${user.uid}/transactions`), {
                amount: parseFloat(amount),
                type,
                category,
                note,
                createdAt: serverTimestamp(),
            });
            onClose();
        } catch (error) {
            console.error("Error adding transaction", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 sm:p-0">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    />

                    <motion.div
                        initial={{ y: "100%" }}
                        animate={{ y: 0 }}
                        exit={{ y: "100%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                        className="relative w-full max-w-md bg-white dark:bg-slate-800 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden"
                    >
                        <div className="p-6 space-y-6">
                            {/* Header */}
                            <div className="flex justify-between items-center">
                                <h2 className="text-xl font-bold dark:text-white">เพิ่มรายการ</h2>
                                <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-full">
                                    <X className="w-6 h-6 text-gray-500" />
                                </button>
                            </div>

                            {/* Type Selector */}
                            <div className="flex p-1 bg-gray-100 dark:bg-slate-700 rounded-xl">
                                <button
                                    onClick={() => setType("expense")}
                                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${type === "expense"
                                        ? "bg-white dark:bg-slate-600 shadow-sm text-red-500"
                                        : "text-gray-500 dark:text-gray-400"
                                        }`}
                                >
                                    รายจ่าย
                                </button>
                                <button
                                    onClick={() => setType("income")}
                                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${type === "income"
                                        ? "bg-white dark:bg-slate-600 shadow-sm text-green-500"
                                        : "text-gray-500 dark:text-gray-400"
                                        }`}
                                >
                                    รายรับ
                                </button>
                            </div>

                            {/* Amount Input */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-500">จำนวนเงิน (บาท)</label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        placeholder="0.00"
                                        autoFocus
                                        className="w-full text-4xl font-bold bg-transparent border-none outline-none placeholder-gray-300 dark:placeholder-slate-600 dark:text-white"
                                    />
                                    <span className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-400 font-medium">THB</span>
                                </div>
                            </div>

                            {/* Category Grid (Only for Expense) */}
                            {type === "expense" && (
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-500">หมวดหมู่</label>
                                    <div className="grid grid-cols-4 gap-3">
                                        {CATEGORIES.map((cat) => (
                                            <button
                                                key={cat.id}
                                                onClick={() => setCategory(cat.id)}
                                                className={`flex flex-col items-center gap-1 p-2 rounded-2xl border transition-all ${category === cat.id
                                                    ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700"
                                                    : "border-transparent hover:bg-gray-50 dark:hover:bg-slate-700"
                                                    }`}
                                            >
                                                <span className="text-2xl">{cat.icon}</span>
                                                <span className="text-xs font-medium dark:text-gray-400">{cat.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Note Input */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-500">บันทึกช่วยจำ (ถ้ามี)</label>
                                <input
                                    type="text"
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                    placeholder="เช่น ค่ากะเพราไก่ไข่ดาว"
                                    className="w-full p-4 rounded-xl bg-gray-50 dark:bg-slate-700/50 border-none outline-none dark:text-white"
                                />
                            </div>

                            {/* Submit Button */}
                            <Button
                                onClick={handleSubmit}
                                className="w-full h-12 text-lg"
                                isLoading={loading}
                                disabled={!amount}
                            >
                                บันทึกรายการ
                            </Button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
