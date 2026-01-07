import { Timestamp } from "firebase/firestore";

export interface UserSettings {
    monthlyIncome: number;
    salaryDay: number;
    currency: string;
}

export interface Financials {
    totalSavings: number;
    lastRollover: string;
}

export interface UserProfile {
    uid: string;
    email: string;
    displayName: string;
    photoURL: string;
    settings: UserSettings;
    financials: Financials;
    isOnboarded: boolean;
}

export type TransactionType = "expense" | "income" | "fixed_payment";

export interface Transaction {
    id: string;
    amount: number;
    type: TransactionType;
    category: string;
    note: string;
    createdAt: Timestamp;
}

export interface RecurringExpense {
    id: string;
    name: string;
    amount: number;
    dueDay: number;
    isActive: boolean;
}
