require 'rails_helper'

RSpec.describe Category, type: :model do
  describe "associations" do
    it { should have_many(:expenses).dependent(:destroy) }
  end

  describe "validations" do
    subject { Category.new(name: "Test") }

    it { should validate_presence_of(:name) }
    it { should validate_uniqueness_of(:name).case_insensitive }
    it { should validate_length_of(:name).is_at_most(100) }
  end
end
