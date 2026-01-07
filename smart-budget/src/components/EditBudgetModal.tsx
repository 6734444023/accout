"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";

interface Props {
    isOpen: boolean;
    onClose: () => void;
    currentIncome: number;
}

export function EditBudgetModal({ isOpen, onClose, currentIncome }: Props) {
    const { user } = useAuth();
    const [income, setIncome] = useState(currentIncome.toString());
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setIncome(currentIncome.toString());
    }, [currentIncome, isOpen]);

    const handleSubmit = async () => {
        if (!user) return;
        setLoading(true);
        try {
            await updateDoc(doc(db, "users", user.uid), {
                "settings.monthlyIncome": parseFloat(income)
            });
            onClose();
        } catch (error) {
            console.error("Error updating income", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    />

                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        className="relative w-full max-w-sm bg-white dark:bg-slate-800 rounded-2xl shadow-xl overflow-hidden"
                    >
                        <div className="p-6 space-y-4">
                            <div className="flex justify-between items-center">
                                <h2 className="text-lg font-bold dark:text-white">แก้ไขเงินเดือน</h2>
                                <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-full">
                                    <X className="w-5 h-5 text-gray-500" />
                                </button>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-500">เงินเดือน / รายรับสุทธิ (บาท)</label>
                                <input
                                    type="number"
                                    value={income}
                                    onChange={(e) => setIncome(e.target.value)}
                                    className="w-full p-4 text-xl font-bold rounded-xl bg-gray-50 dark:bg-slate-700/50 border border-gray-200 dark:border-slate-700 outline-none dark:text-white focus:ring-2 focus:ring-teal-500"
                                />
                            </div>

                            <div className="pt-2">
                                <Button
                                    onClick={handleSubmit}
                                    className="w-full"
                                    isLoading={loading}
                                >
                                    บันทึกการเปลี่ยนแปลง
                                </Button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
