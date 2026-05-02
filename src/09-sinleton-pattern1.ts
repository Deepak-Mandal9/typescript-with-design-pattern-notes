class DatabaseConnection {

  // Step 1: Hold the single instance as a static private field.
  // Static = belongs to the CLASS, not to any instance.
  // Private = no one outside can touch it directly.
  private static instance: DatabaseConnection | null = null;

  // Step 2: Make the constructor PRIVATE.
  // This is the key move — no one can call `new DatabaseConnection()`
  // from outside this class. Ever.
  private constructor(private readonly config: DBConfig) {
    console.log('Opening DB connection...'); // runs exactly once
  }

  // Step 3: Provide a static method as the single access point.
  // First call → creates the instance.
  // Every call after → returns the SAME instance.
  static getInstance(config: DBConfig): DatabaseConnection {
    if (!DatabaseConnection.instance) {
      DatabaseConnection.instance = new DatabaseConnection(config);
    }
    return DatabaseConnection.instance;
  }

  // Step 4: Your actual business methods
  query(sql: string): Promise<unknown[]> {
    console.log(`Executing: ${sql}`);
    return Promise.resolve([]);
  }

  disconnect(): void {
    console.log('Closing DB connection...');
    DatabaseConnection.instance = null;
  }
}

// ── Usage ────────────────────────────────────────────────
const config: DBConfig = { host: 'localhost', port: 5432 };
interface DBConfig {
  host: string;
  port: number;
}

const db1 = DatabaseConnection.getInstance(config);
const db2 = DatabaseConnection.getInstance(config);
const db3 = DatabaseConnection.getInstance(config);

console.log(db1 === db2); // true  ✅
console.log(db2 === db3); // true  ✅
// "Opening DB connection..." printed exactly once ✅

// This still correctly errors at compile time:
//----- const bad = new DatabaseConnection(config); // ❌ TS Error: constructor is private -----//
    
// The three moves: (1) private static instance — stores the one copy. (2) private constructor — blocks new from outside. (3) static getInstance() — the only door in. That's the entire pattern.

// In Node.js, modules are cached after the first require/import.
// This means a module-level export IS already a singleton —
// no getInstance() boilerplate needed.
//
// This is the pattern used in real codebases at Razorpay,
// Atlassian, and most Node.js backend teams.


// db.ts — the entire file is the singleton
import { Pool } from 'pg';

// Created once when the module first loads
const pool = new Pool({
  host:     process.env.DB_HOST,
  port:     Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  max:      20,  // max 20 connections in the pool
});

// Export a thin wrapper — hides pg internals from callers
export const db = {
  query(sql: string, params?: unknown[]) {
    return pool.query(sql, params);
  },
  disconnect() {
    return pool.end();
  },
};

// ── Any file that imports db gets the SAME pool ──────────

// orders.service.ts
// import { db } from './db';
// const orders = await db.query('SELECT * FROM orders'); // uses pool ✅

// // payments.service.ts
// import { db } from './db';
// const txns = await db.query('SELECT * FROM transactions'); // same pool ✅

// Node's module cache ensures db.ts body runs exactly once.
// No getInstance(). No private constructor. Clean.