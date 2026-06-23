import React, { createContext, useContext, useState } from 'react';
import { Expense } from '@/types/expense';

interface ExpenseContextType {
  expenses: Expense[];
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  deleteExpense: (id: string) => void;
}

const ExpenseContext = createContext<ExpenseContextType | undefined>(undefined);

export function ExpenseProvider({ children }: { children: React.ReactNode }) {
  // Seed with some professional mock data so the app isn't empty initially
  const [expenses, setExpenses] = useState<Expense[]>([
    {
      id: '1',
      description: 'Organic Groceries',
      amount: 84.50,
      category: 'Food',
      date: '2026-06-23',
    },
    {
      id: '2',
      description: 'Weekly Metro Pass',
      amount: 35.00,
      category: 'Transport',
      date: '2026-06-22',
    },
    {
      id: '3',
      description: 'High-speed Internet',
      amount: 79.99,
      category: 'Bills',
      date: '2026-06-20',
    },
    {
      id: '4',
      description: 'Cinema Ticket & Snacks',
      amount: 24.50,
      category: 'Other',
      date: '2026-06-18',
    },
  ]);

  const addExpense = (newExpense: Omit<Expense, 'id'>) => {
    const expenseWithId: Expense = {
      ...newExpense,
      id: Math.random().toString(36).substring(2, 9) + Date.now().toString(36),
    };
    setExpenses((prev) => [expenseWithId, ...prev]);
  };

  const deleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((expense) => expense.id !== id));
  };

  return (
    <ExpenseContext.Provider value={{ expenses, addExpense, deleteExpense }}>
      {children}
    </ExpenseContext.Provider>
  );
}

export function useExpenses() {
  const context = useContext(ExpenseContext);
  if (!context) {
    throw new Error('useExpenses must be used within an ExpenseProvider');
  }
  return context;
}
