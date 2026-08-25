import {
  pgTable,
  text,
  timestamp,
  boolean,
  serial,
  integer,
} from "drizzle-orm/pg-core"

// ---------- Better Auth tables (do not rename columns) ----------

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("emailVerified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expiresAt").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
  ipAddress: text("ipAddress"),
  userAgent: text("userAgent"),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
})

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("accountId").notNull(),
  providerId: text("providerId").notNull(),
  issuer: text("issuer"),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("accessToken"),
  refreshToken: text("refreshToken"),
  idToken: text("idToken"),
  accessTokenExpiresAt: timestamp("accessTokenExpiresAt"),
  refreshTokenExpiresAt: timestamp("refreshTokenExpiresAt"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

// ---------- App tables (userId column for scoping, no FKs) ----------

export const classes = pgTable("classes", {
  id: serial("id").primaryKey(),
  userId: text("userId").notNull(),
  name: text("name").notNull(),
  code: text("code"),
  instructor: text("instructor"),
  color: text("color").notNull().default("pink"),
  location: text("location"),
  schedule: text("schedule"),
  defaultTemplate: text("defaultTemplate").notNull().default("cornell"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const notes = pgTable("notes", {
  id: serial("id").primaryKey(),
  userId: text("userId").notNull(),
  classId: integer("classId"),
  title: text("title").notNull(),
  content: text("content").notNull().default(""),
  template: text("template").notNull().default("lecture"),
  color: text("color").notNull().default("pink"),
  pinned: boolean("pinned").notNull().default(false),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const assignments = pgTable("assignments", {
  id: serial("id").primaryKey(),
  userId: text("userId").notNull(),
  classId: integer("classId"),
  title: text("title").notNull(),
  description: text("description"),
  dueDate: timestamp("dueDate"),
  priority: text("priority").notNull().default("medium"),
  status: text("status").notNull().default("todo"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const profile = pgTable("profile", {
  id: serial("id").primaryKey(),
  userId: text("userId").notNull().unique(),
  avatarPath: text("avatarPath"),
  bannerPath: text("bannerPath"),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const files = pgTable("files", {
  id: serial("id").primaryKey(),
  userId: text("userId").notNull(),
  classId: integer("classId"),
  name: text("name").notNull(),
  url: text("url").notNull(),
  contentType: text("contentType"),
  size: integer("size"),
  category: text("category").notNull().default("resource"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
})
