"use client";

import { useAuth } from "@/context/AuthContext";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ArrowLeft, PiggyBank, Edit2, History } from "lucide-react";
import { UserProfile } from "@/types";

export default function SavingsPage() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const [userData, setUserData] = useState<UserProfile | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [newSavings, setNewSavings] = useState("");

    useEffect(() => {
        if (!loading && !user) router.push("/");
    }, [user, loading, router]);

    useEffect(() => {
        if (!user) return;
        const unsub = onSnapshot(doc(db, "users", user.uid), (doc) => {
            if (doc.exists()) {
                const data = doc.data() as UserProfile;
                setUserData(data);
                setNewSavings(data.financials.totalSavings.toString());
            }
        });
        return () => unsub();
    }, [user]);

    const handleUpdate = async () => {
        if (!user) return;
        await updateDoc(doc(db, "users", user.uid), {
            "financials.totalSavings": parseFloat(newSavings)
        });
        setIsEditing(false);
    };

    if (loading || !user || !userData) return <div className="min-h-screen bg-[#F8F9FD]" />;

    return (
        <div className="min-h-screen bg-[#F8F9FD] dark:bg-slate-900 pb-20 font-sans text-slate-900 dark:text-white">
            {/* Header */}
            <div className="px-6 pt-8 pb-4 flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-white shadow-sm hover:bg-gray-100">
                    <ArrowLeft className="w-5 h-5 text-gray-600" />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold">เงินเก็บของคุณ</h1>
                    <p className="text-sm text-gray-500">เป้าหมายเพื่ออนาคต 🎯</p>
                </div>
            </div>

            <div className="px-4 space-y-6 max-w-md mx-auto">
                {/* Main Card */}
                <Card className="p-8 flex flex-col items-center gap-6 bg-gradient-to-br from-[#8E2DE2] to-[#4A00E0] text-white border-0 shadow-xl rounded-[2.5rem] relative overflow-hidden">
                    {/* Decorative Elements */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10" />
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-black/10 rounded-full blur-2xl -ml-10 -mb-10" />

                    <div className="relative z-10 w-20 h-20 bg-white/20 rounded-3xl flex items-center justify-center backdrop-blur-md shadow-inner">
                        <span className="text-4xl">🐷</span>
                    </div>

                    <div className="text-center space-y-2 w-full relative z-10">
                        <p className="text-purple-100 font-medium">ยอดเงินเก็บสะสม</p>
                        {isEditing ? (
                            <div className="flex gap-2 justify-center">
                                <input
                                    type="number"
                                    value={newSavings}
                                    onChange={(e) => setNewSavings(e.target.value)}
                                    className="w-full max-w-[200px] bg-white/20 text-center text-4xl font-bold rounded-2xl p-2 outline-none border-2 border-white/30 focus:border-white transition-all"
                                    autoFocus
                                />
                            </div>
                        ) : (
                            <h1 className="text-5xl font-bold tracking-tight">
                                ฿{userData.financials.totalSavings.toLocaleString()}
                            </h1>
                        )}
                    </div>

                    <Button
                        className={`w-full h-14 rounded-[1.5rem] font-bold text-lg transition-all shadow-lg ${isEditing
                                ? "bg-white text-purple-600 hover:bg-gray-100"
                                : "bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 text-white"
                            }`}
                        onClick={isEditing ? handleUpdate : () => setIsEditing(true)}
                    >
                        {isEditing ? "บันทึกยอดเงิน" : "ปรับปรุงยอดเงิน"}
                        {!isEditing && <Edit2 className="w-5 h-5 ml-2" />}
                    </Button>
                </Card>

                {/* History Section (Placeholder) */}
                <div className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] shadow-sm border border-gray-100 dark:border-slate-700 space-y-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center">
                            <History className="w-5 h-5 text-indigo-500" />
                        </div>
                        <div>
                            <h3 className="font-bold text-lg">ประวัติการออม</h3>
                            <p className="text-xs text-gray-400">รายการย้อนหลัง</p>
                        </div>
                    </div>

                    <div className="py-8 text-center space-y-2 opacity-50">
                        <span className="text-4xl grayscale">📜</span>
                        <p className="text-sm text-gray-500">
                            ยังไม่มีประวัติการออม<br />ระบบจะบันทึกให้อัตโนมัติทุกเดือน
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
