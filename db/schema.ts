import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const progress = sqliteTable("quantkit_progress", {
  account: text("account").primaryKey(),
  revision: integer("revision").notNull(),
  state: text("state").notNull()
});
