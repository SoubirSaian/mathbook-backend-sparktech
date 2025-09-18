import mongoose from "mongoose";

const partialAnswerSchema = new mongoose.Schema({
  answer: {
    type: String,
    required: [true, "Partial answer is required"],
    trim: true,
  },
  marks: {
    type: Number,
    required: [true, "Marks for partial answer is required"],
    min: 0,
  },
});

const questionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: [true, "Question is required"],
    trim: true,
  },
  curriculum: {
    type: String,
    required: [true, "Curriculum is required"],
    trim: true,
  },
  image: {
    type: String,
    default: null,
  },

  // Full marks and full answer
  fullAnswer: {
    type: String,
    required: [true, "Full answer is required"],
    trim: true,
  },
  fullMarks: {
    type: Number,
    required: [true, "Full marks is required"],
    min: 1,
  },

  // Array of partial answers
  partialAnswers: [partialAnswerSchema],

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const QuestionModel = mongoose.models.Question || mongoose.model("Question", questionSchema);

export default QuestionModel;
