import mongoose, { Schema, Document } from "mongoose";

export type BlockType = "title-lg" | "title-md" | "title-sm" | "paragraph";
export type TextDirection = "rtl" | "ltr";

export interface IBlock {
  type: BlockType;
  content: string;
  dir?: TextDirection;
}

export interface IArticle extends Document {
  title: string;
  slug: string;
  summary?: string;
  likes: number;
  likedIPs?: string[];
  blocks: IBlock[];
  createdAt: Date;
  updatedAt: Date;
}

const BlockSchema = new Schema<IBlock>(
  {
    type: {
      type: String,
      enum: ["title-lg", "title-md", "title-sm", "paragraph"],
      required: true,
      default: "paragraph",
    },
    content: { type: String, required: true },
    dir: {
      type: String,
      enum: ["rtl", "ltr"],
      default: "rtl",
    },
  },
  { _id: false }
);

const ArticleSchema = new Schema<IArticle>(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    summary: { type: String },
    likes: { type: Number, default: 0 },
    likedIPs: { type: [String], default: [] },
    blocks: [BlockSchema],
  },
  { timestamps: true }
);

if (mongoose.models.Article) {
  delete mongoose.models.Article;
}

export default mongoose.model<IArticle>("Article", ArticleSchema);