"use client";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { motion } from "framer-motion";
import { Wallet, CheckCircle2 } from "lucide-react";

// Google Logo SVG Component เพื่อความสวยงามสมจริง
const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 mr-2" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.84z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </svg>
);

export default function Home() {
  const { signInWithGoogle, loading } = useAuth();

  const handleLogin = async () => {
    await signInWithGoogle();
  };

  return (
    <main className="min-h-screen w-full flex items-center justify-center bg-[#F3F4F6] dark:bg-slate-900 p-4 overflow-hidden relative font-sans">

      {/* Background Gradients (Atmosphere) */}
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-teal-400/20 rounded-full blur-[120px] mix-blend-multiply animate-pulse" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-blue-400/20 rounded-full blur-[120px] mix-blend-multiply animate-pulse delay-700" />

      <div className="w-full max-w-[400px] z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <Card className="border-0 shadow-2xl bg-white/60 dark:bg-black/40 backdrop-blur-xl border-t border-white/50 rounded-3xl overflow-hidden">
            <div className="p-8 space-y-8">

              {/* Logo & Header */}
              <div className="space-y-4 text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                  className="mx-auto w-16 h-16 bg-gradient-to-tr from-teal-500 to-blue-500 rounded-2xl flex items-center justify-center shadow-lg shadow-teal-500/20"
                >
                  <Wallet className="h-8 w-8 text-white" />
                </motion.div>

                <div className="space-y-1">
                  <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                    SmartBudget
                  </h1>
                  <p className="text-gray-500 dark:text-gray-300 text-sm">
                    จัดการเงินให้เป็นเรื่องง่าย สบายใจทุกสิ้นเดือน
                  </p>
                </div>
              </div>

              {/* Features List */}
              <div className="space-y-4 pt-2">
                {[
                  "คำนวณงบรายวันให้อัตโนมัติ",
                  "เงินเหลือทบเป็นเงินเก็บให้เอง",
                  "แจ้งเตือนบิลและค่าใช้จ่ายประจำ"
                ].map((text, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + (index * 0.1) }}
                    className="flex items-center gap-3 bg-white/50 dark:bg-white/5 p-3 rounded-xl border border-white/20 shadow-sm"
                  >
                    <div className="p-1 rounded-full bg-teal-100 dark:bg-teal-900/50">
                      <CheckCircle2 className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                    </div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                      {text}
                    </span>
                  </motion.div>
                ))}
              </div>

              {/* Action */}
              <div className="pt-4 space-y-4">
                <Button
                  onClick={handleLogin}
                  className="w-full h-14 bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300 rounded-xl text-base font-semibold flex items-center justify-center"
                >
                  <GoogleIcon />
                  เข้าสู่ระบบด้วย Google
                </Button>

                <p className="text-[10px] text-center text-gray-400 leading-tight px-4">
                  การคลิกเข้าสู่ระบบถือว่าคุณยอมรับ<br />
                  <span className="underline cursor-pointer hover:text-teal-500">เงื่อนไขการให้บริการ</span> และ <span className="underline cursor-pointer hover:text-teal-500">นโยบายความเป็นส่วนตัว</span>
                </p>
              </div>

            </div>
          </Card>
        </motion.div>
      </div>
    </main>
  );
}