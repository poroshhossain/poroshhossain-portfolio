import { type Model, Schema } from "mongoose";
import { SKILL_CATEGORIES } from "@/features/skills/validations/skill.schema";
import { getMongooseConnection } from "@/lib/mongoose";

export interface SkillDocument {
  _id: string;
  name: string;
  slug: string;
  category: (typeof SKILL_CATEGORIES)[number];
  icon: string;
  proficiency: number | null;
  featured: boolean;
  isActive: boolean;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const skillSchema = new Schema<SkillDocument>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 100,
      index: true,
    },
    category: {
      type: String,
      required: true,
      enum: SKILL_CATEGORIES,
      index: true,
    },
    icon: { type: String, default: "", trim: true, maxlength: 500 },
    proficiency: { type: Number, min: 0, max: 100, default: null },
    featured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true, index: true },
    displayOrder: { type: Number, default: 0, index: true },
  },
  {
    timestamps: true,
    collection: "portfolio_skills",
    versionKey: false,
  },
);

skillSchema.index({ isActive: 1, category: 1, displayOrder: 1 });

const globalForSkills = globalThis as typeof globalThis & {
  portfolioSkillModel?: Model<SkillDocument>;
};

/** Returns the cached Mongoose model on the shared connection (HMR-safe). */
export async function getSkillModel(): Promise<Model<SkillDocument>> {
  if (globalForSkills.portfolioSkillModel) {
    return globalForSkills.portfolioSkillModel;
  }
  const connection = await getMongooseConnection();
  const model =
    (connection.models.Skill as Model<SkillDocument> | undefined) ??
    connection.model<SkillDocument>("Skill", skillSchema);
  globalForSkills.portfolioSkillModel = model;
  return model;
}
