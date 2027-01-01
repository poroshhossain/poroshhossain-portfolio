import { type Model, Schema } from "mongoose";
import { getMongooseConnection } from "@/lib/mongoose";

export interface ProjectDocument {
  _id: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  thumbnail: string;
  images: string[];
  technologies: string[];
  category: string;
  githubUrl: string;
  liveUrl: string;
  challenges: string[];
  solutions: string[];
  featured: boolean;
  status: "draft" | "published";
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const projectSchema = new Schema<ProjectDocument>(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 140,
      index: true,
    },
    shortDescription: { type: String, default: "", trim: true, maxlength: 240 },
    description: { type: String, default: "", trim: true, maxlength: 10000 },
    thumbnail: { type: String, default: "", trim: true },
    images: { type: [String], default: [] },
    technologies: { type: [String], default: [] },
    category: { type: String, default: "", trim: true, maxlength: 60 },
    githubUrl: { type: String, default: "", trim: true },
    liveUrl: { type: String, default: "", trim: true },
    challenges: { type: [String], default: [] },
    solutions: { type: [String], default: [] },
    featured: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
      index: true,
    },
    displayOrder: { type: Number, default: 0, index: true },
  },
  {
    timestamps: true,
    collection: "portfolio_projects",
    versionKey: false,
  },
);

projectSchema.index({ status: 1, displayOrder: 1 });

const globalForProjects = globalThis as typeof globalThis & {
  portfolioProjectModel?: Model<ProjectDocument>;
};

/** Returns the cached Mongoose model on the shared connection (HMR-safe). */
export async function getProjectModel(): Promise<Model<ProjectDocument>> {
  if (globalForProjects.portfolioProjectModel) {
    return globalForProjects.portfolioProjectModel;
  }
  const connection = await getMongooseConnection();
  const model =
    (connection.models.Project as Model<ProjectDocument> | undefined) ??
    connection.model<ProjectDocument>("Project", projectSchema);
  globalForProjects.portfolioProjectModel = model;
  return model;
}
