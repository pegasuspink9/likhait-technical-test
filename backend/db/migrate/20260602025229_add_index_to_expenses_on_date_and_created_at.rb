class AddIndexToExpensesOnDateAndCreatedAt < ActiveRecord::Migration[7.2]
  def change
    add_index :expenses, [:date, :created_at], order: { date: :desc, created_at: :desc }
  end
end
