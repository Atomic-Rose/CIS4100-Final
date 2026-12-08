function drill(number, topic, tables, prompt, answer, explanation, result, source) {
  return { id:`SQL-WRITE-${number}`, topic, tables, prompt, answer, explanation, result,
    reference:`Adapted from ${source} · Independent Oracle SQL model` };
}
const grid = (label, columns, rows) => ({ label, columns, rows });

export const sqlWriting = [
  drill(1, 'Compound WHERE and LIKE', ['EMP_PRACTICE'],
    'Return emp_id and emp_name for employees in department 20 whose name starts with R or whose phone is missing. Sort by emp_id.',
    `SELECT emp_id, emp_name
FROM EMP_PRACTICE
WHERE dept_id = 20
  AND (emp_name LIKE 'R%' OR phone IS NULL)
ORDER BY emp_id;`,
    'Group the two alternatives so the department filter applies to both. Without parentheses, the OR also admits Rina and Leo because their phones are NULL.',
    grid('Expected rows', ['EMP_ID','EMP_NAME'], [[101,'Rita'],[102,'Ravi'],[103,'Ana']]),
    'Oracle Like Operator slides and Assignments 11 and 13'),
  drill(2, 'SELECT and WHERE', ['DEPT_PRACTICE'],
    'Return all columns for department 40.',
    'SELECT * FROM DEPT_PRACTICE WHERE dept_id = 40;',
    'The asterisk selects every column. The WHERE clause limits the result to department 40.',
    grid('Expected rows', ['DEPT_ID','DEPT_NAME'], [[40,'Support']]),
    'Home Assignment 10-2'),
  drill(3, 'Comparison and ordering', ['STUD_PRACTICE'],
    'Return stud_name and zip for students other than student 110. Sort in ascending order by stud_id.',
    `SELECT stud_name, zip
FROM STUD_PRACTICE
WHERE stud_id <> 110
ORDER BY stud_id;`,
    'The inequality excludes student 110. Oracle can sort by stud_id even when it is not part of this SELECT list.',
    grid('Expected rows', ['STUD_NAME','ZIP'], [['Marty','91006'],['Jo','91001']]),
    'Comparison Operators slides and Class Assignment 12'),
  drill(4, 'Targeted UPDATE', ['STUD_PRACTICE'],
    'Change only student 203’s ZIP code to 91007 and remove their phone number. Write the UPDATE statement.',
    `UPDATE STUD_PRACTICE
SET zip = '91007', phone = NULL
WHERE stud_id = 203;`,
    'The primary key in WHERE limits the change to one row. The missing phone is NULL. The ZIP code is text in this schema.',
    grid('One row updated', ['STUD_ID','FIELD','BEFORE','AFTER'], [[203,'ZIP','91001','91007'],[203,'PHONE','555-0203',null]]),
    'SQL Commands slides and Class Assignment 12'),
  drill(5, 'Targeted DELETE', ['EMP_PRACTICE'],
    'Delete employees in department 40 who have no phone number. Leave employees in other departments alone.',
    `DELETE FROM EMP_PRACTICE
WHERE dept_id = 40 AND phone IS NULL;`,
    'Both conditions must be true. Use IS NULL for a missing phone. Only Leo satisfies both conditions.',
    grid('One row deleted', ['EMP_ID','EMP_NAME','DEPT_ID','PHONE','AFTER'], [[106,'Leo',40,null,'Row removed']]),
    'SQL Commands and Comparison Operators slides'),
  drill(6, 'INSERT', ['STUD_PRACTICE'],
    'Add student 204, Mei, ZIP 91007, with no phone number.',
    `INSERT INTO STUD_PRACTICE (stud_id, stud_name, zip, phone)
VALUES (204, 'Mei', '91007', NULL);`,
    'List the columns explicitly so each value has a clear destination. Student 204 is a new primary key.',
    grid('One row inserted', ['STUD_ID','STUD_NAME','ZIP','PHONE'], [[204,'Mei','91007',null]]),
    'SQL Commands slides and Home Assignment 10'),
  drill(7, 'CREATE TABLE',
    [], 'Create an empty STUD_CONTACT_PRACTICE table. Use a numeric stud_id with up to four digits as the primary key, a required stud_name up to 40 characters, and an optional stud_dob date.',
    `CREATE TABLE STUD_CONTACT_PRACTICE (
  stud_id NUMBER(4) PRIMARY KEY,
  stud_name VARCHAR2(40) NOT NULL,
  stud_dob DATE
);`,
    'The primary key is unique and cannot be NULL. NOT NULL makes the name required. The date is optional. This creates a separate table and does not change STUD_PRACTICE.',
    grid('Expected columns and constraints', ['COLUMN','TYPE','CONSTRAINT'], [
      ['STUD_ID','NUMBER(4)','PRIMARY KEY'],['STUD_NAME','VARCHAR2(40)','NOT NULL'],['STUD_DOB','DATE','Nullable'],
    ]),
    'Data Types and Tables slides and Home Assignment 9-1'),
  drill(8, 'Predict scalar function results', [],
    `Write a query on DUAL returning UPPER('Pam') as NAME, POWER(5, 3) as VALUE, and the last day of February 2025 as MONTH_END in YYYY-MM-DD format. Predict its one output row.`,
    `SELECT UPPER('Pam') AS name,
       POWER(5, 3) AS value,
       TO_CHAR(LAST_DAY(DATE '2025-02-10'), 'YYYY-MM-DD') AS month_end
FROM DUAL;`,
    'DUAL supplies one row. The date literal keeps the result independent of today’s date. The expected output assumes the Gregorian calendar.',
    grid('Expected row', ['NAME','VALUE','MONTH_END'], [['PAM',125,'2025-02-28']]),
    'Oracle SQL Functions slides and Assignment 14'),
  drill(9, 'Predict grouped results', ['EMP_PRACTICE'],
    'Write a query returning one row per dept_id with a row count, count of non-NULL salaries, and total salary. Order by dept_id and predict the results.',
    `SELECT dept_id, COUNT(*) AS row_count,
       COUNT(salary) AS salary_count, SUM(salary) AS total_salary
FROM EMP_PRACTICE
GROUP BY dept_id
ORDER BY dept_id;`,
    'COUNT(*) includes Ana even though her salary is missing. COUNT(salary) and SUM(salary) ignore NULL, and equal salary values still count separately.',
    grid('Expected rows', ['DEPT_ID','ROW_COUNT','SALARY_COUNT','TOTAL_SALARY'], [[10,2,2,8000],[20,4,3,10000],[40,1,1,2500]]),
    'Oracle Aggregate Functions slides and Employee examples'),
];
