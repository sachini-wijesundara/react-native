import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  useColorScheme,
  SafeAreaView,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useExpenses } from '@/context/ExpenseContext';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { Expense, ExpenseCategory } from '@/types/expense';

const CATEGORIES: ExpenseCategory[] = ['Food', 'Transport', 'Bills', 'Other'];

const CATEGORY_CONFIG = {
  Food: { icon: 'fast-food' as const, color: '#f97316', bgColor: '#ffedd5', darkBg: '#3c1e08' },
  Transport: { icon: 'car' as const, color: '#3b82f6', bgColor: '#dbeafe', darkBg: '#0f265c' },
  Bills: { icon: 'receipt' as const, color: '#8b5cf6', bgColor: '#f3e8ff', darkBg: '#2d1b54' },
  Other: { icon: 'options' as const, color: '#6b7280', bgColor: '#f3f4f6', darkBg: '#374151' },
};

export default function HomeScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const { expenses, deleteExpense, isInitialLoadCompleted } = useExpenses();
  const themeColors = Colors[colorScheme];

  // State for filtering
  const [selectedCategory, setSelectedCategory] = useState<'All' | ExpenseCategory>('All');

  // Show loading indicator until AsyncStorage load completes
  if (!isInitialLoadCompleted) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: themeColors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={themeColors.tint} />
        </View>
      </SafeAreaView>
    );
  }

  // Calculate overall total spent (all items)
  const total = expenses.reduce((sum, item) => sum + item.amount, 0);

  // Calculate totals per category for the breakdown chart
  const categoryTotals = expenses.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + item.amount;
    return acc;
  }, {} as Record<ExpenseCategory, number>);

  // Filter expenses list based on selected filter
  const filteredExpenses = selectedCategory === 'All'
    ? expenses
    : expenses.filter((item) => item.category === selectedCategory);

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
      <ThemedView style={[styles.itemContainer, { backgroundColor: themeColors.card }]}>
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
        </View>

        {/* FlatList with Header Components */}
        <FlatList
          data={filteredExpenses}
          keyExtractor={(item) => item.id}
          renderItem={renderExpenseItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View>
              {/* Total Expenses Card */}
              <View style={[styles.totalCard, { backgroundColor: themeColors.card }]}>
                <ThemedText style={styles.totalLabel}>Total Expenses</ThemedText>
                <ThemedText type="title" style={styles.totalValue}>{formatAmount(total)}</ThemedText>
              </View>

              {/* Category Breakdown (Bar Chart) */}
              {total > 0 && (
                <View style={[styles.chartCard, { backgroundColor: themeColors.card }]}>
                  <ThemedText style={styles.chartTitle} type="defaultSemiBold">Category Breakdown</ThemedText>
                  {CATEGORIES.map((cat) => {
                    const categoryTotal = categoryTotals[cat] || 0;
                    const percentage = total > 0 ? (categoryTotal / total) * 100 : 0;
                    const config = CATEGORY_CONFIG[cat];
                    const isDark = colorScheme === 'dark';
                    const progressBg = isDark ? '#1e293b' : '#f1f5f9';

                    return (
                      <View key={cat} style={styles.chartRow}>
                        <View style={styles.chartMeta}>
                          <View style={styles.chartCategoryLabel}>
                            <Ionicons name={config.icon} size={16} color={config.color} style={styles.chartLabelIcon} />
                            <ThemedText style={styles.chartCategoryName}>{cat}</ThemedText>
                          </View>
                          <View style={styles.chartValues}>
                            <ThemedText style={styles.chartAmountText}>{formatAmount(categoryTotal)}</ThemedText>
                            <ThemedText style={styles.chartPercentageText}>{percentage.toFixed(0)}%</ThemedText>
                          </View>
                        </View>
                        <View style={[styles.progressBarContainer, { backgroundColor: progressBg }]}>
                          <View style={[styles.progressBar, { width: `${percentage}%`, backgroundColor: config.color }]} />
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}

              {/* Filters Title */}
              <ThemedText style={styles.sectionTitle} type="defaultSemiBold">Filter by Category</ThemedText>

              {/* Category Filter Chips */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.filterContainer}
                contentContainerStyle={styles.filterContent}
              >
                {['All', ...CATEGORIES].map((cat) => {
                  const isActive = selectedCategory === cat;
                  const isAll = cat === 'All';
                  const config = isAll ? null : CATEGORY_CONFIG[cat as ExpenseCategory];
                  
                  // Premium chip coloring
                  const chipBg = isActive 
                    ? themeColors.tint 
                    : (colorScheme === 'dark' ? '#151c2c' : '#ffffff');
                  const chipBorderColor = isActive
                    ? 'transparent'
                    : (colorScheme === 'dark' ? '#374151' : '#e2e8f0');
                  const chipTextColor = isActive ? '#ffffff' : themeColors.text;

                  return (
                    <TouchableOpacity
                      key={cat}
                      style={[styles.filterChip, { backgroundColor: chipBg, borderColor: chipBorderColor }]}
                      onPress={() => setSelectedCategory(cat as any)}
                      activeOpacity={0.8}
                    >
                      {!isAll && config && (
                        <Ionicons
                          name={config.icon}
                          size={14}
                          color={isActive ? '#ffffff' : config.color}
                          style={styles.filterChipIcon}
                        />
                      )}
                      <ThemedText style={[styles.filterChipText, { color: chipTextColor }]}>
                        {cat}
                      </ThemedText>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {/* Expenses List Title */}
              <View style={styles.listHeaderRow}>
                <ThemedText style={styles.sectionTitle} type="defaultSemiBold">Recent Expenses</ThemedText>
                {selectedCategory !== 'All' && (
                  <View style={styles.activeFilterIndicator}>
                    <ThemedText style={styles.activeFilterIndicatorText}>
                      Filtered: {selectedCategory} ({filteredExpenses.length})
                    </ThemedText>
                  </View>
                )}
              </View>
            </View>
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="receipt-outline" size={64} color={themeColors.icon} style={styles.emptyIcon} />
              <ThemedText style={styles.emptyText} type="subtitle">No expenses found</ThemedText>
              <ThemedText style={styles.emptySubtext}>
                {selectedCategory === 'All'
                  ? 'Tap the + button to add your first expense record.'
                  : `You have no expense records cataloged under "${selectedCategory}".`}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  totalCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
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
  chartCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  chartTitle: {
    fontSize: 16,
    marginBottom: 14,
  },
  chartRow: {
    marginBottom: 12,
  },
  chartMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  chartCategoryLabel: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chartLabelIcon: {
    marginRight: 6,
  },
  chartCategoryName: {
    fontSize: 14,
    fontWeight: '500',
  },
  chartValues: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chartAmountText: {
    fontSize: 14,
    fontWeight: '600',
  },
  chartPercentageText: {
    fontSize: 12,
    opacity: 0.5,
    width: 32,
    textAlign: 'right',
  },
  progressBarContainer: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  sectionTitle: {
    fontSize: 18,
    marginBottom: 12,
  },
  filterContainer: {
    marginBottom: 20,
    flexGrow: 0,
  },
  filterContent: {
    gap: 8,
    paddingRight: 20,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterChipIcon: {
    marginRight: 6,
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: '600',
  },
  listHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  activeFilterIndicator: {
    backgroundColor: 'rgba(79, 70, 229, 0.08)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  activeFilterIndicatorText: {
    fontSize: 12,
    color: '#4f46e5',
    fontWeight: '600',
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
    marginTop: 30,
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
