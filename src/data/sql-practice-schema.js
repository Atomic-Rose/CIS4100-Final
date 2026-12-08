export const practiceTables = {
  DEPT_PRACTICE: {
    columns: [
      ['dept_id', 'NUMBER(3) PRIMARY KEY'],
      ['dept_name', 'VARCHAR2(30) NOT NULL'],
    ],
    rows: [[10, 'Sales'], [20, 'Engineering'], [40, 'Support']],
  },
  EMP_PRACTICE: {
    columns: [
      ['emp_id', 'NUMBER(4) PRIMARY KEY'],
      ['emp_name', 'VARCHAR2(40) NOT NULL'],
      ['dept_id', 'NUMBER(3) NOT NULL REFERENCES DEPT_PRACTICE(dept_id)'],
      ['salary', 'NUMBER(8,2)'],
      ['phone', 'VARCHAR2(20)'],
    ],
    rows: [
      [101, 'Rita', 20, 4000, '555-0101'],
      [102, 'Ravi', 20, 3000, '555-0102'],
      [103, 'Ana', 20, null, null],
      [104, 'Rina', 10, 4000, null],
      [105, 'Pam', 10, 4000, '555-0105'],
      [106, 'Leo', 40, 2500, null],
      [107, 'Maya', 20, 3000, '555-0107'],
    ],
  },
  STUD_PRACTICE: {
    columns: [
      ['stud_id', 'NUMBER(4) PRIMARY KEY'],
      ['stud_name', 'VARCHAR2(40) NOT NULL'],
      ['zip', 'VARCHAR2(5)'],
      ['phone', 'VARCHAR2(20)'],
    ],
    rows: [
      [109, 'Marty', '91006', null],
      [110, 'Sam', '91006', '555-0110'],
      [203, 'Jo', '91001', '555-0203'],
    ],
  },
};

const tables = Object.entries(practiceTables);
const sqlLiteral = value => value === null ? 'NULL' : typeof value === 'number' ? String(value) : `'${value.replaceAll("'", "''")}'`;
const seedStatements = tables.flatMap(([name, table]) => table.rows.map(row =>
  `INSERT INTO ${name} (${table.columns.map(([column]) => column).join(', ')}) VALUES (${row.map(sqlLiteral).join(', ')});`));
const createStatements = tables.map(([name, table]) =>
  `CREATE TABLE ${name} (\n  ${table.columns.map(column => column.join(' ')).join(',\n  ')}\n);`);
const deleteStatements = [...tables].reverse().map(([name]) => `DELETE FROM ${name};`);
export const practiceSqlFiles = {
  setup: {
    name: 'oracle-practice-setup.sql',
    text: ['-- Run once in your Oracle practice schema.', ...createStatements, ...seedStatements, 'COMMIT;', ''].join('\n'),
  },
  reset: {
    name: 'oracle-practice-reset.sql',
    text: ['-- Replaces the sample rows in the three SmartPrep practice tables only.', ...deleteStatements, ...seedStatements, 'COMMIT;', ''].join('\n'),
  },
};
