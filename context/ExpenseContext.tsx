import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Expense } from '@/types/expense';

interface ExpenseContextType {
  expenses: Expense[];
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  deleteExpense: (id: string) => void;
  isInitialLoadCompleted: boolean;
}

const STORAGE_KEY = '@MyApp:expenses';

const DEFAULT_EXPENSES: Expense[] = [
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
];

const ExpenseContext = createContext<ExpenseContextType | undefined>(undefined);

export function ExpenseProvider({ children }: { children: React.ReactNode }) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isInitialLoadCompleted, setIsInitialLoadCompleted] = useState(false);

  // Load persisted expenses from AsyncStorage on mount
  useEffect(() => {
    const loadExpenses = async () => {
      try {
        const storedExpenses = await AsyncStorage.getItem(STORAGE_KEY);
        if (storedExpenses !== null) {
          setExpenses(JSON.parse(storedExpenses));
        } else {
          // If first time open, seed with default mock expenses
          setExpenses(DEFAULT_EXPENSES);
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_EXPENSES));
        }
      } catch (error) {
        console.error('Failed to load expenses from storage:', error);
      } finally {
        setIsInitialLoadCompleted(true);
      }
    };

    loadExpenses();
  }, []);

  const addExpense = async (newExpense: Omit<Expense, 'id'>) => {
    const expenseWithId: Expense = {
      ...newExpense,
      id: Math.random().toString(36).substring(2, 9) + Date.now().toString(36),
    };
    const updatedExpenses = [expenseWithId, ...expenses];
    setExpenses(updatedExpenses);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedExpenses));
    } catch (error) {
      console.error('Failed to save expense to storage:', error);
    }
  };

  const deleteExpense = async (id: string) => {
    const updatedExpenses = expenses.filter((expense) => expense.id !== id);
    setExpenses(updatedExpenses);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedExpenses));
    } catch (error) {
      console.error('Failed to delete expense from storage:', error);
    }
  };

  return (
    <ExpenseContext.Provider value={{ expenses, addExpense, deleteExpense, isInitialLoadCompleted }}>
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
