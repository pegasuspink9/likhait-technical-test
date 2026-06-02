/**
 * Form component for adding/editing expenses
 */

import React, { useState, useEffect } from "react";
import { ExpenseFormData } from "../types";
import { fetchCategories, createCategory } from "../services/api";
import { TextField, SelectBox, Button, Modal } from "../vibes";
import { useExpenseForm } from "../hooks/useExpenseForm";
import { CategoryForm } from "./CategoryForm";
import { COLORS } from "../constants/colors";
import { formatDate } from "../utils/expenseUtils";

interface ExpenseFormProps {
  initialData?: Partial<ExpenseFormData>;
  onSubmit: (data: ExpenseFormData) => Promise<void>;
  onCancel?: () => void;
  submitLabel?: string;
}

export function ExpenseForm({
  initialData,
  onSubmit,
  onCancel,
  submitLabel = "Add Expense",
}: ExpenseFormProps) {
  const [categories, setCategories] = useState<Array<{ id: number; name: string }>>([]);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const selectRef = React.useRef<HTMLSelectElement>(null);

  const { formData, errors, isSubmitting, handleChange, handleSubmit } =
    useExpenseForm({
      initialData,
      onSubmit,
    });

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const data = await fetchCategories();
      setCategories(data);
    } catch (error) {
      console.error("Failed to load categories:", error);
    }
  };

  const handleCreateCategory = async (name: string) => {
    try {
      await createCategory(name);
      await loadCategories();
      handleChange("category", name);
      setIsCategoryModalOpen(false);
    } catch (error: any) {
      // Re-throw to be caught by CategoryForm's onSubmit handler
      throw error;
    }
  };

  const formStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  };

  const buttonGroupStyle: React.CSSProperties = {
    display: "flex",
    gap: "0.5rem",
    marginTop: "0.5rem",
  };

  const categoryRowStyle: React.CSSProperties = {
    display: "flex",
    gap: "0.5rem",
    alignItems: "flex-end",
  };

  const categoryOptions = categories.map((category) => ({
    value: category.name,
    label: category.name,
  }));

  return (
    <>
      <form onSubmit={handleSubmit} style={formStyle}>
        <TextField
          label="Amount"
          type="number"
          step="0.01"
          placeholder="0.00"
          value={formData.amount}
          autoFocus
          onChange={(e) => handleChange("amount", e.target.value)}
          onBlur={() => {
            if (formData.amount) {
              const val = parseFloat(formData.amount);
              if (!isNaN(val) && val > 0) {
                handleChange("amount", val.toFixed(2));
              }
            }
          }}
          error={errors.amount}
          fullWidth
          required
        />

        <TextField
          label="Description"
          type="text"
          placeholder="Enter description"
          value={formData.description}
          onChange={(e) => handleChange("description", e.target.value)}
          onBlur={() => {
            if (formData.description.trim() && selectRef.current) {
              try {
                if (typeof selectRef.current.showPicker === 'function') {
                  selectRef.current.showPicker();
                } else {
                  selectRef.current.focus();
                }
              } catch (e) {
                selectRef.current.focus();
              }
            }
          }}
          error={errors.description}
          fullWidth
          required
        />

        <div style={categoryRowStyle}>
          <div style={{ flex: 1 }}>
            <SelectBox
              label="Category"
              options={categoryOptions}
              value={formData.category}
              selectRef={selectRef}
              onChange={(e) => handleChange("category", e.target.value)}
              error={errors.category}
              fullWidth
              required
            />
          </div>
          <Button
            type="button"
            variant="secondary"
            size="small"
            onClick={() => setIsCategoryModalOpen(true)}
            style={{
              marginBottom: errors.category ? "1.25rem" : "0",
              whiteSpace: "nowrap",
              fontSize: "0.8rem",
              padding: "0.5rem 0.75rem",
              color: COLORS.primary.p07,
              borderColor: COLORS.primary.p04,
            }}
          >
            + New
          </Button>
        </div>

        <TextField
          label="Date"
          type="date"
          value={formData.date}
          onChange={(e) => handleChange("date", e.target.value)}
          error={errors.date}
          max={formatDate(new Date())}
          fullWidth
          required
        />

        <div style={buttonGroupStyle}>
          <Button
            type="submit"
            variant="primary"
            disabled={isSubmitting}
            fullWidth
          >
            {isSubmitting ? "Submitting..." : submitLabel}
          </Button>
          {onCancel && (
            <Button
              type="button"
              variant="secondary"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          )}
        </div>
      </form>

      <Modal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        title="Create New Category"
      >
        <CategoryForm
          onSubmit={handleCreateCategory}
          onCancel={() => setIsCategoryModalOpen(false)}
        />
      </Modal>
    </>
  );
}
