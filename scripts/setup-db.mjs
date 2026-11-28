import { readFile } from "node:fs/promises";
import mysql from "mysql2/promise";

const SQL_FILES = ["schema.sql", "procedures.sql", "triggers.sql", "seed.sql"];
const database = process.env.DB_NAME ?? "versus";
const reset = process.argv.includes("--reset");

function splitStatements(sql) {
  const statements = [];
  let delimiter = ";";
  let buffer = [];
  for (const line of sql.split("\n")) {
    const directive = line.match(/^DELIMITER\s+(\S+)\s*$/i);
    if (directive) {
      delimiter = directive[1];
      continue;
    }
    buffer.push(line);
    if (line.trimEnd().endsWith(delimiter)) {
      const statement = buffer.join("\n").trimEnd().slice(0, -delimiter.length).trim();
      if (statement) statements.push(statement);
      buffer = [];
    }
  }
  return statements;
}

const connection = await mysql.createConnection({
  host: process.env.DB_HOST ?? "localhost",
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER ?? "root",
  password: process.env.DB_PASSWORD ?? "",
});

try {
  if (reset) await connection.query(`DROP DATABASE IF EXISTS \`${database}\``);
  await connection.query(`CREATE DATABASE \`${database}\``);
  await connection.query(`USE \`${database}\``);
  for (const file of SQL_FILES) {
    const sql = await readFile(new URL(`../db/${file}`, import.meta.url), "utf8");
    for (const statement of splitStatements(sql)) {
      await connection.query(statement);
    }
    console.log(`applied db/${file}`);
  }
} finally {
  await connection.end();
}
