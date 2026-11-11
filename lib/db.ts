import mysql from "mysql2/promise";

// Un solo pool per processo (anche con l'hot reload in sviluppo).
const g = globalThis as unknown as { __rvPool?: mysql.Pool };

export const db =
  g.__rvPool ??
  (g.__rvPool = mysql.createPool({
    host: process.env.DB_HOST ?? "localhost",
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? "root",
    password: process.env.DB_PASSWORD ?? "",
    database: process.env.DB_NAME ?? "rosario",
    charset: "utf8mb4",
    dateStrings: true,
    connectionLimit: 5,
  }));
