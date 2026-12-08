export const sqlChapters = [
  { number: 1, title: 'SQL statement types', subtitle: 'DDL and DML' },
  { number: 2, title: 'Data types and tables', subtitle: 'CREATE TABLE, constraints and ALTER TABLE' },
  { number: 3, title: 'SQL commands', subtitle: 'SELECT, INSERT, UPDATE and DELETE' },
  { number: 4, title: 'Comparison operators', subtitle: 'WHERE, IN, NULL and ORDER BY' },
  { number: 5, title: 'LIKE and compound filters', subtitle: 'Wildcards, AND and OR' },
  { number: 6, title: 'Oracle SQL functions', subtitle: 'DUAL, numeric, text and date functions' },
  { number: 7, title: 'Aggregate functions', subtitle: 'COUNT, SUM, AVG and GROUP BY' },
];
const slides = ['SQL Commands', 'Data Types and Tables', 'SQL Commands', 'Comparison Operators', 'Oracle Like Operator', 'Oracle SQL Functions', 'Oracle Aggregate Functions'];
const assignments = ['Home 9-1', 'Home 9-1 and 9-2', 'Home 10-1 and 10-2', 'Home 11 and Class 12', 'Home and Class 13', 'Home and Class 14', 'Employee examples'];
function studyItem(chapter, number, topic, prompt, answer, explanation, choices) {
  return {
    id: `SQL3050-${chapter}-${number}`, chapter, topic, prompt, choices, answer, explanation,
    type: 'multiple-choice', concept: `sql3050-${chapter}-${topic.toLowerCase()}`,
    reference: `Adapted from ${slides[chapter - 1]} slides · ${assignments[chapter - 1]} · Independent study answer`,
  };
}
export const sqlQuestions = [
  studyItem(1,1,'DDL and DML','Which statement changes the definition of an existing table?',0,
    'ALTER TABLE changes the table structure. UPDATE changes values in rows.', ['ALTER TABLE','UPDATE','INSERT','DELETE']),
  studyItem(1,2,'DDL and DML','Which statement removes selected rows while leaving the table definition in place?',1,
    'DELETE with a WHERE clause removes matching rows. DROP TABLE removes the table itself.', ['DROP TABLE','DELETE','ALTER TABLE','CREATE TABLE']),
  studyItem(2,1,'Data types','Which Oracle type stores variable-length character values?',0,
    'VARCHAR2 stores variable-length text. CHAR uses a fixed length and can pad values.', ['VARCHAR2','CHAR','NUMBER','DATE']),
  studyItem(2,2,'Data types','Which declaration best fits a student birth date?',2,
    'DATE stores a calendar date and time components. A four-digit NUMBER cannot represent a full date by itself.', ['NUMBER(4)','CHAR(1)','DATE','NUMBER(2)']),
  studyItem(2,3,'Constraints','What does a primary key enforce for its key columns?',0,
    'A primary key identifies each row with a unique, non-null key.', ['Unique and non-null values','Unique values with nulls allowed','Text values only','Values in ascending order']),
  studyItem(3,1,'Data changes','Which clause assigns new column values in an UPDATE statement?',2,
    'SET specifies assignments. WHERE limits the affected rows.', ['FROM','ORDER BY','SET','VALUES']),
  studyItem(3,2,'Data changes','In INSERT INTO student (stud_id, stud_name) VALUES (109, \'Marty\'), which value goes into stud_id?',0,
    'VALUES matches the listed columns by position. The first value goes into the first column.', ['109','Marty','NULL','The current row count']),
  studyItem(3,3,'Data changes','What does DELETE FROM student do when no WHERE clause is present?',1,
    'Without WHERE, every row is eligible for deletion. The table definition remains.', ['Deletes only the first row','Deletes all rows','Drops the table definition','Deletes only rows with null values']),
  studyItem(4,1,'Filtering','How do you select rows with a missing stud_address?',2,
    'Use IS NULL to test for a missing value. Equality with NULL does not produce TRUE.', ['stud_address = NULL','stud_address <> NULL','stud_address IS NULL','stud_address = \'NULL\'']),
  studyItem(4,2,'Filtering','Which filter selects department numbers 20 and 40?',0,
    'IN tests whether a value matches any value in its list.', ['depno IN (20, 40)','depno = 20 AND depno = 40','depno BETWEEN 20 AND 40','depno <> 20']),
  studyItem(4,3,'Sorting','Which clause sorts salaries from highest to lowest?',1,
    'DESC sorts in descending order.', ['ORDER BY salary ASC','ORDER BY salary DESC','GROUP BY salary','WHERE salary DESC']),
  studyItem(5,1,'Patterns','Which pattern matches names starting with R?',0,
    'Percent matches zero or more characters, so R% matches R followed by any suffix.', ["LIKE 'R%'","LIKE '%R'","LIKE '_R'","LIKE 'R_'"]),
  studyItem(5,2,'Patterns','What does the underscore match in LIKE \'_a%\'?',1,
    'The underscore matches exactly one character. The second character must be a, and percent allows any suffix.', ['Any number of characters','Exactly one character','No characters','Only a digit']),
  studyItem(6,1,'Numeric functions','What does SELECT ABS(-131.8) FROM DUAL return?',2,
    'ABS returns a number’s magnitude without its sign.', ['-131.8','132','131.8','131']),
  studyItem(6,2,'Text functions',"What does SELECT LOWER('India') FROM DUAL return?",0,
    'LOWER converts letters to lowercase.', ['india','INDIA','India','5']),
  studyItem(6,3,'Date functions','Which Oracle function returns the last day of the month containing a date?',2,
    'LAST_DAY returns the month’s last day for the supplied date.', ['CURRENT_DATE','SYSDATE','LAST_DAY','ROUND']),
  studyItem(7,1,'Counting','Which expression counts every row in a group, including rows with a NULL salary?',0,
    'COUNT(*) counts rows. COUNT(salary) counts only rows with a non-null salary.', ['COUNT(*)','COUNT(salary)','SUM(salary)','AVG(salary)']),
  studyItem(7,2,'Grouping','Which clause creates one group per department when computing average salary?',2,
    'GROUP BY depno forms one group for each department number. AVG then runs on each group.', ['ORDER BY depno','WHERE depno','GROUP BY depno','SELECT DISTINCT salary']),
  studyItem(7,3,'Aggregates','Which function returns the smallest non-null salary in a group?',1,
    'MIN returns the smallest non-null input. MAX returns the largest.', ['AVG','MIN','MAX','SUM']),
];

function exercise(chapter, number, kind, prompt, answer, explanation) {
  return { ...studyItem(chapter,number,kind,prompt,answer,explanation), format:'written' };
}
export const sqlRecall = [
  exercise(2,4,'Write the query','Create a student table with stud_id as a numeric primary key, stud_name as variable-length text up to 40 characters, and stud_dob as a date.',
    'CREATE TABLE student (\n  stud_id NUMBER PRIMARY KEY,\n  stud_name VARCHAR2(40),\n  stud_dob DATE\n);',
    'PRIMARY KEY supplies uniqueness and the non-null requirement. VARCHAR2 holds names of different lengths.'),
  exercise(3,4,'Write the query','Table: department(depno NUMBER, depname VARCHAR2(40)). Return all columns for department 40.',
    'SELECT * FROM department WHERE depno = 40;',
    'The asterisk selects every column. The WHERE clause limits rows to department 40.'),
  exercise(4,4,'Write the query','Table: student(stud_id NUMBER, stud_name VARCHAR2(40), zip VARCHAR2(10)). Return stud_name and zip for students other than 110, sorted by stud_id.',
    'SELECT stud_name, zip\nFROM student\nWHERE stud_id <> 110\nORDER BY stud_id;',
    'Use the identifier provided in this schema: stud_id. The inequality excludes 110, and ORDER BY defaults to ascending.'),
  exercise(5,3,'Predict the result',"Table: emp(emp_name VARCHAR2(40), emp_salary NUMBER). Rows: ('Rita', 4000), ('Ravi', 3000), ('Ana', 4500).\n\nSELECT emp_name FROM emp\nWHERE emp_salary > 3000 AND emp_name LIKE 'R%';",
    'Rita',
    'Rita satisfies both conditions. Ravi is exactly 3000 and Ana does not start with R.'),
  exercise(6,4,'Predict the result',"What does this Oracle query return?\n\nSELECT UPPER('Pam') AS name, POWER(5, 3) AS value FROM DUAL;",
    'NAME | VALUE\nPAM  | 125',
    'UPPER converts the text to uppercase. POWER(5, 3) computes five cubed. DUAL supplies one row.'),
  exercise(7,4,'Predict the result','Table: employee(depno NUMBER, salary NUMBER). Rows: (10, 1000), (10, NULL), (20, 3000).\n\nSELECT depno, COUNT(*) AS rows_in_group, COUNT(salary) AS salaries\nFROM employee GROUP BY depno ORDER BY depno;',
    'DEPNO | ROWS_IN_GROUP | SALARIES\n10    | 2             | 1\n20    | 1             | 1',
    'COUNT(*) counts all rows in the department. COUNT(salary) ignores the NULL salary.'),
];
