"use client";

import { useAuth } from "@/context/AuthContext";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Button } from "@/components/ui/Button";
import { ArrowRight, ChevronLeft, Wallet, Calendar, PiggyBank, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";

export default function OnboardingPage() {
    const { user } = useAuth();
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        monthlyIncome: "",
        salaryDay: 25, // Default เป็น number แล้ว
        totalSavings: "",
    });

    useEffect(() => {
        if (!user) router.push("/");
    }, [user, router]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // Function สำหรับเลือกวันจากปฏิทิน
    const handleDaySelect = (day: number) => {
        setFormData({ ...formData, salaryDay: day });
    };

    const handleNext = () => setStep((prev) => prev + 1);
    const handleBack = () => setStep((prev) => prev - 1);

    const handleSubmit = async () => {
        if (!user) return;
        setLoading(true);
        try {
            await updateDoc(doc(db, "users", user.uid), {
                "settings.monthlyIncome": parseFloat(formData.monthlyIncome),
                "settings.salaryDay": formData.salaryDay,
                "financials.totalSavings": parseFloat(formData.totalSavings) || 0,
                "financials.lastRollover": new Date().toISOString().split("T")[0],
                isOnboarded: true,
            });
            router.push("/dashboard");
        } catch (error) {
            console.error("Error:", error);
        } finally {
            setLoading(false);
        }
    };

    if (!user) return null;

    const slideVariants = {
        enter: (direction: number) => ({ x: direction > 0 ? 50 : -50, opacity: 0 }),
        center: { zIndex: 1, x: 0, opacity: 1 },
        exit: (direction: number) => ({ zIndex: 0, x: direction < 0 ? 50 : -50, opacity: 0 })
    };

    return (
        <div className="min-h-screen bg-[#F8F9FD] dark:bg-slate-900 flex flex-col relative overflow-hidden font-sans text-slate-900 dark:text-white">

            {/* Progress Bar */}
            <div className="w-full h-1.5 bg-gray-200 dark:bg-gray-800 fixed top-0 z-50">
                <motion.div
                    className="h-full bg-teal-500"
                    initial={{ width: "0%" }}
                    animate={{ width: `${(step / 3) * 100}%` }}
                    transition={{ duration: 0.3 }}
                />
            </div>

            {/* Header Navigation */}
            <div className="px-6 pt-8 pb-4 flex items-center justify-between z-10">
                {step > 1 ? (
                    <button onClick={handleBack} className="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
                        <ChevronLeft className="w-6 h-6 text-gray-500" />
                    </button>
                ) : <div className="w-10" />}

                <div className="text-sm font-semibold text-gray-400">
                    ขั้นตอนที่ {step}/3
                </div>
                <div className="w-10" />
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col px-4 pb-28 max-w-md mx-auto w-full overflow-y-auto no-scrollbar">
                <AnimatePresence mode="wait" custom={step}>

                    {/* STEP 1: INCOME */}
                    {step === 1 && (
                        <motion.div
                            key="step1"
                            variants={slideVariants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            className="space-y-8 text-center mt-10"
                        >
                            <div className="w-16 h-16 bg-teal-100 dark:bg-teal-900/30 rounded-3xl mx-auto flex items-center justify-center mb-6">
                                <Wallet className="w-8 h-8 text-teal-600 dark:text-teal-400" />
                            </div>

                            <div className="space-y-2">
                                <h1 className="text-3xl font-bold">รับเงินเดือนเท่าไหร่ครับ?</h1>
                                <p className="text-gray-500">ระบุรายรับรวมต่อเดือนเพื่อคำนวณงบ</p>
                            </div>

                            <div className="relative pt-8">
                                <input
                                    type="number"
                                    inputMode="numeric"
                                    name="monthlyIncome"
                                    value={formData.monthlyIncome}
                                    onChange={handleChange}
                                    placeholder="0"
                                    autoFocus
                                    className="w-full bg-transparent text-center text-5xl font-bold placeholder-gray-300 dark:placeholder-gray-700 outline-none focus:ring-0 p-0 text-teal-600 dark:text-teal-400 caret-teal-500"
                                />
                                <span className="block mt-4 text-sm font-medium text-gray-400">บาท / เดือน</span>
                            </div>
                        </motion.div>
                    )}

                    {/* STEP 2: SALARY DAY (CALENDAR UI) */}
                    {step === 2 && (
                        <motion.div
                            key="step2"
                            variants={slideVariants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            className="space-y-6 text-center mt-4"
                        >
                            <div className="space-y-2 mb-4">
                                <h1 className="text-3xl font-bold">เงินออกวันไหน?</h1>
                                <p className="text-gray-500">
                                    ทุกวันที่ <span className="font-bold text-blue-500 text-lg">{formData.salaryDay}</span> ของเดือน
                                </p>
                            </div>

                            {/* Calendar Grid */}
                            <div className="bg-white dark:bg-slate-800 rounded-3xl p-4 shadow-sm border border-gray-100 dark:border-slate-700">
                                <div className="grid grid-cols-7 gap-2">
                                    {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                                        <motion.button
                                            key={day}
                                            whileTap={{ scale: 0.9 }}
                                            onClick={() => handleDaySelect(day)}
                                            className={clsx(
                                                "aspect-square rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-200",
                                                formData.salaryDay === day
                                                    ? "bg-blue-500 text-white shadow-lg shadow-blue-500/30 scale-110"
                                                    : "bg-gray-50 dark:bg-slate-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-600"
                                            )}
                                        >
                                            {day}
                                        </motion.button>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* STEP 3: SAVINGS */}
                    {step === 3 && (
                        <motion.div
                            key="step3"
                            variants={slideVariants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            className="space-y-8 text-center mt-10"
                        >
                            <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/30 rounded-3xl mx-auto flex items-center justify-center mb-6">
                                <PiggyBank className="w-8 h-8 text-purple-600 dark:text-purple-400" />
                            </div>

                            <div className="space-y-2">
                                <h1 className="text-3xl font-bold">มีเงินเก็บเท่าไหร่แล้ว?</h1>
                                <p className="text-gray-500">ใส่ 0 ได้ถ้ายังไม่ได้เริ่มเก็บ</p>
                            </div>

                            <div className="relative pt-8">
                                <input
                                    type="number"
                                    inputMode="numeric"
                                    name="totalSavings"
                                    value={formData.totalSavings}
                                    onChange={handleChange}
                                    placeholder="0"
                                    autoFocus
                                    className="w-full bg-transparent text-center text-5xl font-bold placeholder-gray-300 dark:placeholder-gray-700 outline-none focus:ring-0 p-0 text-purple-600 dark:text-purple-400 caret-purple-500"
                                />
                                <span className="block mt-4 text-sm font-medium text-gray-400">บาท</span>
                            </div>
                        </motion.div>
                    )}

                </AnimatePresence>
            </div>

            {/* Footer Action Button */}
            <div className="fixed bottom-0 left-0 right-0 p-6 bg-white/90 dark:bg-slate-900/90 backdrop-blur-lg border-t border-gray-100 dark:border-white/5 z-20">
                <div className="max-w-md mx-auto">
                    {step < 3 ? (
                        <Button
                            onClick={handleNext}
                            disabled={step === 1 && !formData.monthlyIncome}
                            className="w-full h-14 rounded-full text-lg font-semibold bg-gray-900 hover:bg-black text-white dark:bg-teal-500 dark:text-white dark:hover:bg-teal-400 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            ถัดไป <ArrowRight className="ml-2 w-5 h-5" />
                        </Button>
                    ) : (
                        <Button
                            onClick={handleSubmit}
                            isLoading={loading}
                            className="w-full h-14 rounded-full text-lg font-semibold bg-teal-500 hover:bg-teal-400 text-white transition-all shadow-lg shadow-teal-500/30 hover:shadow-xl hover:scale-[1.02]"
                        >
                            เริ่มต้นใช้งาน <Check className="ml-2 w-5 h-5" />
                        </Button>
                    )}
                </div>
            </div>

        </div>
    );
}