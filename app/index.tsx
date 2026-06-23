import React from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  useColorScheme,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useExpenses } from '@/context/ExpenseContext';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { Expense } from '@/types/expense';

const CATEGORY_CONFIG = {
  Food: { icon: 'fast-food' as const, color: '#f97316', bgColor: '#ffedd5', darkBg: '#3c1e08' },
  Transport: { icon: 'car' as const, color: '#3b82f6', bgColor: '#dbeafe', darkBg: '#0f265c' },
  Bills: { icon: 'receipt' as const, color: '#8b5cf6', bgColor: '#f3e8ff', darkBg: '#2d1b54' },
  Other: { icon: 'options' as const, color: '#6b7280', bgColor: '#f3f4f6', darkBg: '#374151' },
};

export default function HomeScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const { expenses, deleteExpense } = useExpenses();
  const themeColors = Colors[colorScheme];

  // Calculate running total
  const total = expenses.reduce((sum, item) => sum + item.amount, 0);

  // Format currency
  const formatAmount = (amount: number) => {
    return `Rs. ${amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  // Format date nicely
  const formatDate = (dateStr: string) => {
    try {
      const [year, month, day] = dateStr.split('-');
      const date = new Date(Number(year), Number(month) - 1, Number(day));
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const renderExpenseItem = ({ item }: { item: Expense }) => {
    const config = CATEGORY_CONFIG[item.category] || CATEGORY_CONFIG.Other;
    const isDark = colorScheme === 'dark';
    const categoryBg = isDark ? config.darkBg : config.bgColor;

    return (
      <ThemedView style={styles.itemContainer}>
        {/* Category Icon */}
        <View style={[styles.iconContainer, { backgroundColor: categoryBg }]}>
          <Ionicons name={config.icon} size={24} color={config.color} />
        </View>

        {/* Expense Info */}
        <View style={styles.infoContainer}>
          <ThemedText style={styles.description} type="defaultSemiBold">
            {item.description}
          </ThemedText>
          <View style={styles.metaRow}>
            <View style={[styles.categoryBadge, { backgroundColor: categoryBg }]}>
              <ThemedText style={[styles.categoryText, { color: config.color }]}>
                {item.category}
              </ThemedText>
            </View>
            <ThemedText style={styles.dateText}>
              {formatDate(item.date)}
            </ThemedText>
          </View>
        </View>

        {/* Amount & Delete */}
        <View style={styles.rightActions}>
          <ThemedText style={styles.amountText} type="defaultSemiBold">
            {formatAmount(item.amount)}
          </ThemedText>
          <TouchableOpacity
            onPress={() => deleteExpense(item.id)}
            style={styles.deleteButton}
            activeOpacity={0.6}
            accessibilityLabel={`Delete ${item.description}`}
          >
            <Ionicons name="trash-outline" size={20} color="#ef4444" />
          </TouchableOpacity>
        </View>
      </ThemedView>
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: themeColors.background }]}>
      <ThemedView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <ThemedText style={styles.welcomeText}>Welcome back</ThemedText>
            <ThemedText type="title" style={styles.mainTitle}>Expenses</ThemedText>
          </View>
          <TouchableOpacity
            style={[styles.headerAddBtn, { backgroundColor: themeColors.tint }]}
            onPress={() => router.push('/add-expense')}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Total Expenses Card */}
        <View style={[styles.totalCard, { backgroundColor: colorScheme === 'dark' ? '#1f2937' : '#f3f4f6' }]}>
          <ThemedText style={styles.totalLabel}>Total Expenses</ThemedText>
          <ThemedText type="title" style={styles.totalValue}>{formatAmount(total)}</ThemedText>
        </View>

        {/* Scrollable List */}
        <FlatList
          data={expenses}
          keyExtractor={(item) => item.id}
          renderItem={renderExpenseItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="receipt-outline" size={64} color={themeColors.icon} style={styles.emptyIcon} />
              <ThemedText style={styles.emptyText} type="subtitle">No expenses yet</ThemedText>
              <ThemedText style={styles.emptySubtext}>
                Tap the + button to add your first expense record.
              </ThemedText>
            </View>
          }
        />

        {/* Floating Action Button */}
        <TouchableOpacity
          style={[styles.fab, { backgroundColor: themeColors.tint }]}
          onPress={() => router.push('/add-expense')}
          activeOpacity={0.8}
          accessibilityLabel="Add new expense"
        >
          <Ionicons name="add" size={28} color="#fff" />
        </TouchableOpacity>
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15,
    marginBottom: 20,
  },
  welcomeText: {
    fontSize: 14,
    opacity: 0.6,
  },
  mainTitle: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  headerAddBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    // shadow for premium feel
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  totalCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  totalLabel: {
    fontSize: 14,
    opacity: 0.7,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  totalValue: {
    fontSize: 32,
    fontWeight: 'bold',
    lineHeight: 38,
  },
  listContent: {
    paddingBottom: 100, // space for FAB
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(128,128,128,0.1)',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  infoContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  description: {
    fontSize: 16,
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginRight: 8,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '600',
  },
  dateText: {
    fontSize: 12,
    opacity: 0.5,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  amountText: {
    fontSize: 16,
    fontWeight: '700',
  },
  deleteButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 6,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
    paddingHorizontal: 20,
  },
  emptyIcon: {
    marginBottom: 16,
    opacity: 0.6,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    opacity: 0.6,
    textAlign: 'center',
    lineHeight: 20,
  },
});
