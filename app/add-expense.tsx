import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  useColorScheme,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useExpenses } from '@/context/ExpenseContext';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { ExpenseCategory } from '@/types/expense';

const CATEGORIES: ExpenseCategory[] = ['Food', 'Transport', 'Bills', 'Other'];

const CATEGORY_STYLES = {
  Food: { icon: 'fast-food' as const, color: '#f97316', bgColor: '#ffedd5', darkBg: '#3c1e08' },
  Transport: { icon: 'car' as const, color: '#3b82f6', bgColor: '#dbeafe', darkBg: '#0f265c' },
  Bills: { icon: 'receipt' as const, color: '#8b5cf6', bgColor: '#f3e8ff', darkBg: '#2d1b54' },
  Other: { icon: 'options' as const, color: '#6b7280', bgColor: '#f3f4f6', darkBg: '#374151' },
};

export default function AddExpenseScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const themeColors = Colors[colorScheme];
  const { addExpense } = useExpenses();

  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Food');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [date, setDate] = useState(() => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  });

  const [error, setError] = useState('');

  const handleSave = () => {
    if (!description.trim()) {
      setError('Please enter a description');
      return;
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Please enter a valid amount greater than 0');
      return;
    }

    // Validate date format (YYYY-MM-DD)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      setError('Please enter a valid date in YYYY-MM-DD format');
      return;
    }

    setError('');
    addExpense({
      description: description.trim(),
      amount: parsedAmount,
      category,
      date,
    });
    router.back();
  };

  const isDark = colorScheme === 'dark';

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: themeColors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={themeColors.text} />
            </TouchableOpacity>
            <ThemedText type="subtitle" style={styles.headerTitle}>Add Expense</ThemedText>
            <View style={styles.placeholder} />
          </View>

          {/* Form Card */}
          <ThemedView style={styles.formContainer}>
            {error ? (
              <View style={styles.errorContainer}>
                <Ionicons name="alert-circle-outline" size={20} color="#ef4444" />
                <ThemedText style={styles.errorText}>{error}</ThemedText>
              </View>
            ) : null}

            {/* Description Input */}
            <View style={styles.inputGroup}>
              <ThemedText style={styles.label} type="defaultSemiBold">Description</ThemedText>
              <TextInput
                style={[styles.input, { color: themeColors.text, borderColor: isDark ? '#374151' : '#e5e7eb', backgroundColor: isDark ? '#1f2937' : '#f9fafb' }]}
                placeholder="What did you buy?"
                placeholderTextColor={isDark ? '#9ca3af' : '#9ca3af'}
                value={description}
                onChangeText={setDescription}
                autoFocus
              />
            </View>

            {/* Amount Input */}
            <View style={styles.inputGroup}>
              <ThemedText style={styles.label} type="defaultSemiBold">Amount (Rs.)</ThemedText>
              <TextInput
                style={[styles.input, { color: themeColors.text, borderColor: isDark ? '#374151' : '#e5e7eb', backgroundColor: isDark ? '#1f2937' : '#f9fafb' }]}
                placeholder="0.00"
                placeholderTextColor={isDark ? '#9ca3af' : '#9ca3af'}
                value={amount}
                onChangeText={setAmount}
                keyboardType="decimal-pad"
              />
            </View>

            {/* Date Input */}
            <View style={styles.inputGroup}>
              <ThemedText style={styles.label} type="defaultSemiBold">Date (YYYY-MM-DD)</ThemedText>
              <TextInput
                style={[styles.input, { color: themeColors.text, borderColor: isDark ? '#374151' : '#e5e7eb', backgroundColor: isDark ? '#1f2937' : '#f9fafb' }]}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={isDark ? '#9ca3af' : '#9ca3af'}
                value={date}
                onChangeText={setDate}
              />
            </View>

            {/* Category Selector */}
            <View style={styles.inputGroup}>
              <ThemedText style={styles.label} type="defaultSemiBold">Category</ThemedText>
              
              {/* Dropdown Header Button */}
              <TouchableOpacity
                style={[
                  styles.dropdownHeader,
                  {
                    borderColor: isDark ? '#374151' : '#e5e7eb',
                    backgroundColor: isDark ? '#1f2937' : '#f9fafb',
                  },
                ]}
                onPress={() => setIsDropdownOpen(!isDropdownOpen)}
                activeOpacity={0.8}
              >
                <View style={styles.selectedCategoryInfo}>
                  <Ionicons
                    name={CATEGORY_STYLES[category].icon}
                    size={20}
                    color={CATEGORY_STYLES[category].color}
                    style={styles.dropdownIcon}
                  />
                  <ThemedText style={styles.dropdownSelectedText}>{category}</ThemedText>
                </View>
                <Ionicons
                  name={isDropdownOpen ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={themeColors.text}
                />
              </TouchableOpacity>

              {/* Dropdown Options List */}
              {isDropdownOpen && (
                <View
                  style={[
                    styles.dropdownList,
                    {
                      borderColor: isDark ? '#374151' : '#e5e7eb',
                      backgroundColor: isDark ? '#1f2937' : '#f9fafb',
                    },
                  ]}
                >
                  {CATEGORIES.map((cat) => {
                    const isSelected = category === cat;
                    const config = CATEGORY_STYLES[cat];
                    return (
                      <TouchableOpacity
                        key={cat}
                        style={[
                          styles.dropdownItem,
                          isSelected && { backgroundColor: isDark ? '#111827' : '#f3f4f6' },
                        ]}
                        onPress={() => {
                          setCategory(cat);
                          setIsDropdownOpen(false);
                        }}
                        activeOpacity={0.7}
                      >
                        <Ionicons
                          name={config.icon}
                          size={18}
                          color={config.color}
                          style={styles.dropdownIcon}
                        />
                        <ThemedText
                          style={[
                            styles.dropdownItemText,
                            isSelected && { fontWeight: 'bold', color: themeColors.tint },
                          ]}
                        >
                          {cat}
                        </ThemedText>
                        {isSelected && (
                          <Ionicons
                            name="checkmark"
                            size={18}
                            color={themeColors.tint}
                            style={styles.checkmarkIcon}
                          />
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </View>

            {/* Save Button */}
            <TouchableOpacity
              style={[styles.saveButton, { backgroundColor: themeColors.tint }]}
              onPress={handleSave}
              activeOpacity={0.8}
            >
              <ThemedText style={styles.saveButtonText} type="defaultSemiBold">
                Save Expense
              </ThemedText>
            </TouchableOpacity>
          </ThemedView>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(128,128,128,0.1)',
    marginBottom: 20,
  },
  closeButton: {
    padding: 8,
    borderRadius: 8,
  },
  headerTitle: {
    fontWeight: 'bold',
  },
  placeholder: {
    width: 40,
  },
  formContainer: {
    borderRadius: 16,
    padding: 16,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
    gap: 8,
  },
  errorText: {
    color: '#ef4444',
    fontSize: 14,
    flex: 1,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 15,
    marginBottom: 8,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  dropdownHeader: {
    height: 48,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectedCategoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dropdownIcon: {
    marginRight: 10,
  },
  dropdownSelectedText: {
    fontSize: 16,
  },
  dropdownList: {
    borderWidth: 1,
    borderRadius: 10,
    marginTop: 8,
    overflow: 'hidden',
  },
  dropdownItem: {
    height: 48,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(128,128,128,0.1)',
  },
  dropdownItemText: {
    fontSize: 15,
    flex: 1,
  },
  checkmarkIcon: {
    marginLeft: 'auto',
  },
  saveButton: {
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
  },
});
