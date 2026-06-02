require 'rails_helper'

RSpec.describe Expense, type: :model do
  describe "associations" do
    it { should belong_to(:category) }
  end

  describe "validations" do
    it { should validate_presence_of(:amount) }
    it { should validate_numericality_of(:amount).is_greater_than(0) }
    it { should validate_presence_of(:description) }
    it { should validate_presence_of(:category_id) }
    it { should validate_presence_of(:date) }

    describe "date_cannot_be_in_the_future" do
      let(:category) { Category.create!(name: "Food") }

      it "is valid for today's date" do
        expense = Expense.new(
          amount: 50.0,
          description: "Lunch",
          category: category,
          date: Date.today
        )
        expect(expense).to be_valid
      end

      it "is valid for a past date" do
        expense = Expense.new(
          amount: 50.0,
          description: "Lunch",
          category: category,
          date: Date.today - 1.day
        )
        expect(expense).to be_valid
      end

      it "is invalid for a future date" do
        expense = Expense.new(
          amount: 50.0,
          description: "Lunch",
          category: category,
          date: Date.today + 1.day
        )
        expect(expense).not_to be_valid
        expect(expense.errors[:date]).to include("cannot be in the future")
      end
    end
  end
end
