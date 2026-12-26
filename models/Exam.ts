import mongoose, { Schema, Document } from "mongoose";

export type ScoringMode = "percentage" | "score";

export interface IExamSubject {
  subjectName: string;
  totalQuestions: number;
  coefficient: number;
  maxScore?: number;
}

export interface ISubjectScore {
  subjectName: string;
  totalQuestions: number;
  correctAnswers: number;
  wrongAnswers: number;
  percentage: number;
  coefficient?: number;
  score?: number;
  maxScore?: number;
}

export interface IStudentExamResult {
  studentId: mongoose.Types.ObjectId;
  firstName: string;
  lastName: string;
  nationalId: string;
  scores: ISubjectScore[];
  totalScore?: number;
  scoringMode?: ScoringMode;
  totalPercentage: number;
  rank?: number;
  isCompleted: boolean;
}

export interface IExam extends Document {
  title: string;
  grade: number;
  scoringMode?: ScoringMode;
  maxTotalScore?: number;
  isPublished: boolean;
  subjects: IExamSubject[];
  results: IStudentExamResult[];
  createdAt: Date;
}

const ExamSubjectSchema = new Schema<IExamSubject>({
  subjectName: { type: String, required: true },
  totalQuestions: { type: Number, required: true, default: 0 },
  coefficient: { type: Number, default: 1 },
  maxScore: { type: Number, default: 20 },
});

const SubjectScoreSchema = new Schema<ISubjectScore>({
  subjectName: { type: String, required: true },
  totalQuestions: { type: Number, default: 0 },
  correctAnswers: { type: Number, default: 0 },
  wrongAnswers: { type: Number, default: 0 },
  percentage: { type: Number, default: 0 },
  coefficient: { type: Number, default: 1 },
  score: { type: Number, default: 0 },
  maxScore: { type: Number, default: 20 },
});

const StudentExamResultSchema = new Schema<IStudentExamResult>({
  studentId: {
    type: Schema.Types.ObjectId,
    ref: "GradeStudent",
    required: true,
  },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  nationalId: { type: String, required: true },
  scores: [SubjectScoreSchema],
  totalScore: { type: Number, default: 0 },
  scoringMode: {
    type: String,
    enum: ["percentage", "score"],
    default: "percentage",
  },
  totalPercentage: { type: Number, default: 0 },
  rank: { type: Number, default: 0 },
  isCompleted: { type: Boolean, default: false },
});

const ExamSchema = new Schema<IExam>(
  {
    title: { type: String, required: true },
    grade: { type: Number, required: true },
    scoringMode: {
      type: String,
      enum: ["percentage", "score"],
      default: "percentage",
    },
    maxTotalScore: { type: Number, default: 100 },
    isPublished: { type: Boolean, default: false },
    subjects: [ExamSubjectSchema],
    results: [StudentExamResultSchema],
  },
  { timestamps: true },
);

export default mongoose.models.Exam ||
  mongoose.model<IExam>("Exam", ExamSchema);