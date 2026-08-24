import {
  pgTable,
  uuid,
  text,
  varchar,
  boolean,
  bigserial,
  bigint,
  timestamp,
  index,
} from 'drizzle-orm/pg-core';

// ─── Users ────────────────────────────────────────────────────────────────────
export const users = pgTable('users', {
  id:           uuid('id').primaryKey().defaultRandom(),
  email:        text('email').unique().notNull(),
  passwordHash: text('password_hash').notNull(),
  createdAt:    timestamp('created_at').defaultNow().notNull(),
});

// ─── URLs ─────────────────────────────────────────────────────────────────────
export const urls = pgTable(
  'urls',
  {
    id:         bigserial('id', { mode: 'number' }).primaryKey(),
    shortCode:  varchar('short_code', { length: 10 }).unique().notNull(),
    longUrl:    text('long_url').notNull(),
    userId:     uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
    createdAt:  timestamp('created_at').defaultNow().notNull(),
    expiresAt:  timestamp('expires_at'),
    isActive:   boolean('is_active').default(true).notNull(),
    clickCount: bigint('click_count', { mode: 'number' }).default(0).notNull(),
  },
  (table) => ({
    shortCodeIdx: index('idx_short_code').on(table.shortCode),
    userIdx:      index('idx_user_urls').on(table.userId),
  }),
);

// ─── Types ────────────────────────────────────────────────────────────────────
export type User    = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Url     = typeof urls.$inferSelect;
export type NewUrl  = typeof urls.$inferInsert;
