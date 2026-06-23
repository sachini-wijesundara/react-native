export type ExpenseCategory = 'Food' | 'Transport' | 'Bills' | 'Other';

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: ExpenseCategory;
  date: string; // ISO 8601 date string (e.g., "2026-06-23") for easy serialization and storage
}
