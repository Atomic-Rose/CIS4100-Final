# CIS 3050 Oracle SQL Question Bank

An export of the current SmartPrep bank for editing and review. IDs are the same as in the app. Choices appear in source order here and may be shuffled during a quiz.

| Question type | Count |
| --- | ---: |
| Multiple choice | 50 |
| True/False | 10 |
| Ungraded recall | 15 |
| Write SQL drills | 9 |
| **Total** | **84** |

## Scored questions and chapter recall

### Chapter 1 · SQL statement types

#### SQL3050-1-1 · DDL and DML

**Format** Multiple choice

Which statement changes the definition of an existing table?

- **A.** ALTER TABLE
- **B.** UPDATE
- **C.** INSERT
- **D.** DELETE

**Correct answer** A. ALTER TABLE

**Explanation** ALTER TABLE changes the table structure. UPDATE changes values in rows.

**Source** Adapted from SQL Commands slides · Home 9-1 · Independent study answer

#### SQL3050-1-2 · DDL and DML

**Format** Multiple choice

Which statement removes selected rows while leaving the table definition in place?

- **A.** DROP TABLE
- **B.** DELETE
- **C.** ALTER TABLE
- **D.** CREATE TABLE

**Correct answer** B. DELETE

**Explanation** DELETE with a WHERE clause removes matching rows. DROP TABLE removes the table itself.

**Source** Adapted from SQL Commands slides · Home 9-1 · Independent study answer

#### SQL3050-1-3 · DDL and DML

**Format** Multiple choice

Which statement is DDL, removes every row from STUDENT, and keeps the table definition?

- **A.** DELETE FROM student
- **B.** DROP TABLE student
- **C.** TRUNCATE TABLE student
- **D.** ALTER TABLE student DROP COLUMN stud\_name

**Correct answer** C. TRUNCATE TABLE student

**Explanation** TRUNCATE TABLE empties the table and keeps its definition. DELETE is DML. DROP TABLE removes the table object.

**Source** Adapted from Home Assignment 9-2, multiple choice 8 · SQL and Different types Of SQL Statements, slides 17–19 · Independent study answer

#### SQL3050-1-4 · DDL and DML

**Format** True/False

In Oracle, an ordinary ROLLBACK can undo a DELETE that is still uncommitted, but cannot undo TRUNCATE TABLE.

- **A.** True
- **B.** False

**Correct answer** A. True

**Explanation** DELETE is transactional DML. TRUNCATE TABLE is DDL and cannot be rolled back.

**Source** Adapted from SQL and Different types Of SQL Statements, slides 17–18 · Independent study answer

#### SQL3050-1-5 · Abbreviation

**Format** Abbreviation

What does DDL stand for?

**Model answer**

Data Definition Language

**Explanation** DDL defines database objects. CREATE TABLE, ALTER TABLE, and TRUNCATE TABLE are examples.

**Source** Adapted from SQL and Different types Of SQL Statements, slides 9 and 11 · Independent study answer

#### SQL3050-1-6 · Abbreviation

**Format** Abbreviation

What does DML stand for?

**Model answer**

Data Manipulation Language

**Explanation** INSERT, UPDATE, and DELETE work with rows and are examples of DML.

**Source** Adapted from SQL and Different types Of SQL Statements, slides 9 and 13 · Home Assignment 10-1, item 6 · Independent study answer

### Chapter 2 · Data types and tables

#### SQL3050-2-1 · Data types

**Format** Multiple choice

Which Oracle type stores variable-length character values?

- **A.** VARCHAR2
- **B.** CHAR
- **C.** NUMBER
- **D.** DATE

**Correct answer** A. VARCHAR2

**Explanation** VARCHAR2 stores variable-length text. CHAR uses a fixed length and can pad values.

**Source** Adapted from Data Types and Tables slides · Home 9-1 and 9-2 · Independent study answer

#### SQL3050-2-2 · Data types

**Format** Multiple choice

Which declaration best fits a student birth date?

- **A.** NUMBER(4)
- **B.** CHAR(1)
- **C.** DATE
- **D.** NUMBER(2)

**Correct answer** C. DATE

**Explanation** DATE stores a calendar date and time components. A four-digit NUMBER cannot represent a full date by itself.

**Source** Adapted from Data Types and Tables slides · Home 9-1 and 9-2 · Independent study answer

#### SQL3050-2-3 · Constraints

**Format** Multiple choice

What does a primary key enforce for its key columns?

- **A.** Unique and non-null values
- **B.** Unique values with nulls allowed
- **C.** Text values only
- **D.** Values in ascending order

**Correct answer** A. Unique and non-null values

**Explanation** A primary key identifies each row with a unique, non-null key.

**Source** Adapted from Data Types and Tables slides · Home 9-1 and 9-2 · Independent study answer

#### SQL3050-2-5 · Identifiers

**Format** Multiple choice

Which is a valid unquoted Oracle table name?

- **A.** 2Orders
- **B.** Order\_Items2
- **C.** Order-Items
- **D.** SELECT

**Correct answer** B. Order\_Items2

**Explanation** An unquoted name starts with a letter. It may include digits, underscores, dollar signs, and number signs. Spaces, hyphens, and reserved words are excluded.

**Source** Adapted from Data Types and Tables, slide 11 · Home Assignment 9-2, multiple choice 1–3 · Independent study answer

#### SQL3050-2-6 · Identifiers

**Format** Multiple choice

What is the maximum length of an ordinary unquoted table name in Oracle Database 12.1?

- **A.** 30 bytes
- **B.** 128 bytes
- **C.** 30 characters regardless of encoding
- **D.** 256 bytes

**Correct answer** A. 30 bytes

**Explanation** Oracle Database 12.1 allows up to 30 bytes for a table name. A multibyte character may use more than one byte.

**Source** Adapted from Data Types and Tables, slide 11 · Home Assignment 9-2, multiple choice 4 · Independent study answer

#### SQL3050-2-7 · Identifiers

**Format** True/False

With COMPATIBLE set to 12.2 in Oracle Database 12.2, an ordinary table name can be up to 128 bytes long.

- **A.** True
- **B.** False

**Correct answer** A. True

**Explanation** The limit for ordinary table names is 128 bytes when COMPATIBLE is 12.2 or higher.

**Source** Adapted from Data Types and Tables, slide 11 · Independent study answer

#### SQL3050-2-8 · Table structure

**Format** Multiple choice

In SQL\*Plus, which command lists the column names, data types, and nullability for STUDENT?

- **A.** SELECT \* FROM student
- **B.** SHOW COLUMNS FROM student
- **C.** ORDER BY student DESC
- **D.** DESCRIBE student

**Correct answer** D. DESCRIBE student

**Explanation** DESCRIBE is a SQL\*Plus command. DESC is its short form. ORDER BY … DESC uses the same abbreviation for descending sort.

**Source** Adapted from Data Types and Tables, slide 18 · Home Assignment 9-2, multiple choice 7 · Independent study answer

#### SQL3050-2-9 · Table structure

**Format** Multiple choice

Which Oracle statement adds a nullable PHONE column to STUDENT as VARCHAR2(20)?

- **A.** ALTER TABLE student ADD COLUMN phone VARCHAR2(20)
- **B.** ALTER TABLE student ADD phone VARCHAR2(20)
- **C.** ALTER TABLE student MODIFY phone VARCHAR2(20)
- **D.** UPDATE student SET phone VARCHAR2(20)

**Correct answer** B. ALTER TABLE student ADD phone VARCHAR2(20)

**Explanation** ALTER TABLE … ADD introduces a column definition. Oracle does not use COLUMN after ADD in this form.

**Source** Adapted from Data Types and Tables, slide 19 · Home Assignment 9-1, correction 1 and query 2 · Independent study answer

#### SQL3050-2-10 · Table structure

**Format** Multiple choice

STUDENT already has an EMAIL column. Which statement defines it as VARCHAR2(50) without changing its name?

- **A.** ALTER TABLE student ADD email VARCHAR2(50)
- **B.** UPDATE student SET email = VARCHAR2(50)
- **C.** ALTER TABLE student MODIFY email VARCHAR2(50)
- **D.** ALTER TABLE student RENAME COLUMN email TO VARCHAR2(50)

**Correct answer** C. ALTER TABLE student MODIFY email VARCHAR2(50)

**Explanation** MODIFY changes the definition of an existing column. ADD creates a new one and RENAME COLUMN changes its name.

**Source** Adapted from Data Types and Tables, slide 19 · Home Assignment 9-1, query 4 · Independent study answer

#### SQL3050-2-11 · Table structure

**Format** Multiple choice

Which Oracle statement removes only the PHONE column from STUDENT?

- **A.** ALTER TABLE student DROP COLUMN phone
- **B.** ALTER TABLE student DROP phone
- **C.** DELETE FROM student WHERE phone IS NOT NULL
- **D.** DROP TABLE student

**Correct answer** A. ALTER TABLE student DROP COLUMN phone

**Explanation** DROP COLUMN phone removes that one column. To drop a list of columns, Oracle also supports DROP (column1, column2).

**Source** Adapted from Data Types and Tables, slide 19 · Home Assignment 9-1, correction 2 · Independent study answer

#### SQL3050-2-12 · Table structure

**Format** Multiple choice

Which statement renames the existing DEPPHONE column to DEP\_PHONE in DEPARTMENT?

- **A.** ALTER TABLE department RENAME TO dep\_phone
- **B.** ALTER TABLE department MODIFY depphone TO dep\_phone
- **C.** ALTER TABLE department RENAME COLUMN depphone TO dep\_phone
- **D.** UPDATE department SET depphone = dep\_phone

**Correct answer** C. ALTER TABLE department RENAME COLUMN depphone TO dep\_phone

**Explanation** ALTER TABLE … RENAME COLUMN … TO … renames a column. ALTER TABLE … RENAME TO … renames the table itself.

**Source** Adapted from Data Types and Tables, slide 20 · Home Assignment 9-1, queries 3 and 6 · Independent study answer

#### SQL3050-2-13 · Constraints

**Format** Multiple choice

A single nullable EMAIL column must reject duplicate non-NULL addresses. Which constraint fits?

- **A.** NOT NULL
- **B.** UNIQUE
- **C.** PRIMARY KEY
- **D.** FOREIGN KEY

**Correct answer** B. UNIQUE

**Explanation** A single-column UNIQUE constraint rejects duplicate non-NULL values and permits NULLs. A primary key also requires a value.

**Source** Adapted from Data Types and Tables, slide 12 · Home Assignment 9-2, multiple choice 11 · Independent study answer

#### SQL3050-2-14 · Constraints

**Format** True/False

An Oracle foreign key on a single nullable DEPNO column permits NULL. A non-NULL value must match the referenced key.

- **A.** True
- **B.** False

**Correct answer** A. True

**Explanation** The foreign key checks non-NULL values against an existing referenced primary or unique key. Add NOT NULL if every row must reference one.

**Source** Adapted from Data Types and Tables, slides 12 and 17 · Independent study answer

#### SQL3050-2-4 · Write the query

**Format** Written or result prediction

Create a student table with stud\_id as a numeric primary key, stud\_name as variable-length text up to 40 characters, and stud\_dob as a date.

**Model answer**

```text
CREATE TABLE student (
  stud_id NUMBER PRIMARY KEY,
  stud_name VARCHAR2(40),
  stud_dob DATE
);
```

**Explanation** PRIMARY KEY supplies uniqueness and the non-null requirement. VARCHAR2 holds names of different lengths.

**Source** Adapted from Data Types and Tables slides · Home 9-1 and 9-2 · Independent study answer

#### SQL3050-2-15 · Abbreviation

**Format** Abbreviation

What full SQL\*Plus command does DESC abbreviate when entered before a table name?

**Model answer**

DESCRIBE

**Explanation** DESC STUDENT and DESCRIBE STUDENT list the column definitions. In ORDER BY, DESC has a different meaning.

**Source** Adapted from Data Types and Tables, slide 18 · Home Assignment 9-2, multiple choice 7 · Independent study answer

### Chapter 3 · SQL commands

#### SQL3050-3-1 · Data changes

**Format** Multiple choice

Which clause assigns new column values in an UPDATE statement?

- **A.** FROM
- **B.** ORDER BY
- **C.** SET
- **D.** VALUES

**Correct answer** C. SET

**Explanation** SET specifies assignments. WHERE limits the affected rows.

**Source** Adapted from SQL Commands slides · Home 10-1 and 10-2 · Independent study answer

#### SQL3050-3-2 · Data changes

**Format** Multiple choice

In INSERT INTO student (stud\_id, stud\_name) VALUES (109, 'Marty'), which value goes into stud\_id?

- **A.** 109
- **B.** Marty
- **C.** NULL
- **D.** The current row count

**Correct answer** A. 109

**Explanation** VALUES matches the listed columns by position. The first value goes into the first column.

**Source** Adapted from SQL Commands slides · Home 10-1 and 10-2 · Independent study answer

#### SQL3050-3-3 · Data changes

**Format** Multiple choice

What does DELETE FROM student do when no WHERE clause is present?

- **A.** Deletes only the first row
- **B.** Deletes all rows
- **C.** Drops the table definition
- **D.** Deletes only rows with null values

**Correct answer** B. Deletes all rows

**Explanation** Without WHERE, every row is eligible for deletion. The table definition remains.

**Source** Adapted from SQL Commands slides · Home 10-1 and 10-2 · Independent study answer

#### SQL3050-3-5 · Data changes

**Format** Multiple choice

DEPT has columns ID and NAME. How many rows does INSERT ALL INTO dept (id, name) VALUES (10, 'Sales') INTO dept (id, name) VALUES (20, 'IT') SELECT \* FROM dual insert, assuming no constraints are violated?

- **A.** Zero
- **B.** One
- **C.** Three
- **D.** Two

**Correct answer** D. Two

**Explanation** DUAL supplies one source row. The unconditional INSERT ALL executes both INTO clauses once for that row.

**Source** Adapted from SQL Commands, slides 10–12 · Home Assignment 10-1, item 3 · Independent study answer

#### SQL3050-3-6 · Data changes

**Format** Multiple choice

A table has ID NUMBER and NAME VARCHAR2(20). Which statement assigns numeric ID 7 and text name Jo using matching value types?

- **A.** INSERT INTO student (name, id) VALUES ('Jo', 7)
- **B.** INSERT INTO student (name, id) VALUES (7, 'Jo')
- **C.** INSERT INTO student (id, name) VALUES (7)
- **D.** INSERT INTO student (id, name) VALUES ('Jo', 7)

**Correct answer** A. INSERT INTO student (name, id) VALUES ('Jo', 7)

**Explanation** In (name, id), the first value goes into NAME and the second goes into ID. The quotes mark 'Jo' as text.

**Source** Adapted from SQL Commands, slides 7–8 · Home Assignment 10-1, item 7 · Independent study answer

#### SQL3050-3-7 · Data changes

**Format** Multiple choice

PRODUCT has (ID, PRICE) rows (7, 50), (8, 50), and (9, 60). What does UPDATE product SET price = 75 WHERE id = 7 do?

- **A.** Changes the price of all three rows to 75
- **B.** Changes ID 8’s price to 75
- **C.** Changes ID 7’s price from 50 to 75
- **D.** Adds a new row with ID 7

**Correct answer** C. Changes ID 7’s price from 50 to 75

**Explanation** The WHERE clause selects ID 7, and SET changes its price to 75. The other two rows keep their existing prices.

**Source** Adapted from SQL Commands, slides 13–14 · Home Assignment 10-1, item 11 · Independent study answer

#### SQL3050-3-8 · Data changes

**Format** True/False

DELETE FROM customer WHERE zip = 91006 removes matching rows and leaves the CUSTOMER table in place.

- **A.** True
- **B.** False

**Correct answer** A. True

**Explanation** WHERE limits the deletion to rows whose ZIP equals 91006. The table definition remains.

**Source** Adapted from SQL Commands, slides 15–16 · Home Assignment 10-1, item 10 · Independent study answer

#### SQL3050-3-9 · Data changes

**Format** True/False

For Oracle VARCHAR2, assigning a string containing one space has the same effect as assigning NULL.

- **A.** True
- **B.** False

**Correct answer** B. False

**Explanation** A single space is a character value of length 1. Oracle treats a zero-length character string as NULL. Use SET column = NULL to clear a value explicitly.

**Source** Adapted from SQL Commands, slides 9 and 14 · Home Assignment 10-2, items 7–8 · Class Assignment 12, item 2 · Independent study answer

#### SQL3050-3-4 · Write the query

**Format** Written or result prediction

Table: department(depno NUMBER, depname VARCHAR2(40)). Return all columns for department 40.

**Model answer**

SELECT \* FROM department WHERE depno = 40;

**Explanation** The asterisk selects every column. The WHERE clause limits rows to department 40.

**Source** Adapted from SQL Commands slides · Home 10-1 and 10-2 · Independent study answer

#### SQL3050-3-10 · Fill in

**Format** Fill-in

Complete the statement that inserts both rows: INSERT \_\_\_ INTO dept (id) VALUES (10) INTO dept (id) VALUES (20) SELECT \* FROM dual.

**Model answer**

ALL

**Explanation** Each INTO clause runs for the one row returned by the source query against DUAL.

**Source** Adapted from SQL Commands, slides 10–12 · Home Assignment 10-1, item 3 · Independent study answer

### Chapter 4 · Comparison operators

#### SQL3050-4-1 · Filtering

**Format** Multiple choice

How do you select rows with a missing stud\_address?

- **A.** stud\_address = NULL
- **B.** stud\_address &lt;&gt; NULL
- **C.** stud\_address IS NULL
- **D.** stud\_address = 'NULL'

**Correct answer** C. stud\_address IS NULL

**Explanation** Use IS NULL to test for a missing value. Equality with NULL does not produce TRUE.

**Source** Adapted from Comparison Operators slides · Home 11 and Class 12 · Independent study answer

#### SQL3050-4-2 · Filtering

**Format** Multiple choice

Which filter selects department numbers 20 and 40?

- **A.** depno IN (20, 40)
- **B.** depno = 20 AND depno = 40
- **C.** depno BETWEEN 20 AND 40
- **D.** depno &lt;&gt; 20

**Correct answer** A. depno IN (20, 40)

**Explanation** IN tests whether a value matches any value in its list.

**Source** Adapted from Comparison Operators slides · Home 11 and Class 12 · Independent study answer

#### SQL3050-4-3 · Sorting

**Format** Multiple choice

Which clause sorts salaries from highest to lowest?

- **A.** ORDER BY salary ASC
- **B.** ORDER BY salary DESC
- **C.** GROUP BY salary
- **D.** WHERE salary DESC

**Correct answer** B. ORDER BY salary DESC

**Explanation** DESC sorts in descending order.

**Source** Adapted from Comparison Operators slides · Home 11 and Class 12 · Independent study answer

#### SQL3050-4-5 · Filtering

**Format** Multiple choice

Which set contains three valid Oracle inequality operators?

- **A.** &lt;&gt;, &lt;=, &gt;=
- **B.** !=, =, ^=
- **C.** &lt;&gt;, !=, ^=
- **D.** &lt;&gt;, &gt;&lt;, =

**Correct answer** C. &lt;&gt;, !=, ^=

**Explanation** Oracle accepts &lt;&gt;, !=, and ^= for “not equal”. &lt;= and &gt;= express inclusive ordering comparisons.

**Source** Adapted from Comparison Operators, slide 5 · Home Assignment 11, item 1 · Independent study answer

#### SQL3050-4-6 · Sorting

**Format** Multiple choice

STUDENT (STUD\_ID, STUD\_NAME) has (110, 'June'), (105, 'Lin'), and (109, 'Jo'). What does SELECT stud\_name FROM student WHERE stud\_id &lt;= 109 ORDER BY stud\_id return in order?

- **A.** Jo, Lin
- **B.** Lin, Jo
- **C.** Lin, Jo, June
- **D.** June, Jo

**Correct answer** B. Lin, Jo

**Explanation** The filter keeps IDs 105 and 109. ORDER BY defaults to ASC and can sort by a column omitted from this SELECT list.

**Source** Adapted from Comparison Operators, slides 9 and 14 · Class Assignment 12, item 3 · Independent study answer

#### SQL3050-4-7 · Filtering

**Format** Multiple choice

STUDENT has names 'June', 'Marty', 'Lin', and NULL. Which values pass WHERE stud\_name NOT IN ('June', 'Marty')?

- **A.** Lin and NULL
- **B.** June and Marty
- **C.** Marty and Lin
- **D.** Lin only

**Correct answer** D. Lin only

**Explanation** Lin differs from both listed names. A NULL name yields UNKNOWN, and WHERE keeps only rows whose condition is TRUE.

**Source** Adapted from Comparison Operators, slide 12 · Class Assignment 12, item 14 · Independent study answer

#### SQL3050-4-8 · Filtering

**Format** True/False

WHERE sup\_email IS NOT NULL selects supplier rows whose email has a non-NULL value.

- **A.** True
- **B.** False

**Correct answer** A. True

**Explanation** IS NOT NULL succeeds when the value is present. The condition does not validate the email address format.

**Source** Adapted from Comparison Operators, slides 11–12 · Class Assignment 12, item 8 · Independent study answer

#### SQL3050-4-4 · Write the query

**Format** Written or result prediction

Table: student(stud\_id NUMBER, stud\_name VARCHAR2(40), zip VARCHAR2(10)). Return stud\_name and zip for students other than 110, sorted by stud\_id.

**Model answer**

```text
SELECT stud_name, zip
FROM student
WHERE stud_id <> 110
ORDER BY stud_id;
```

**Explanation** Use the identifier provided in this schema: stud\_id. The inequality excludes 110, and ORDER BY defaults to ascending.

**Source** Adapted from Comparison Operators slides · Home 11 and Class 12 · Independent study answer

#### SQL3050-4-9 · Abbreviation

**Format** Abbreviation

Which three-letter keyword explicitly requests the default sort direction in ORDER BY?

**Model answer**

ASC

**Explanation** ASC means ascending. DESC requests descending order.

**Source** Adapted from Comparison Operators, slide 14 · Home Assignment 11, default option item · Independent study answer

### Chapter 5 · LIKE and compound filters

#### SQL3050-5-1 · Patterns

**Format** Multiple choice

Which pattern matches names starting with R?

- **A.** LIKE 'R%'
- **B.** LIKE '%R'
- **C.** LIKE '\_R'
- **D.** LIKE 'R\_'

**Correct answer** A. LIKE 'R%'

**Explanation** Percent matches zero or more characters, so R% matches R followed by any suffix.

**Source** Adapted from Oracle Like Operator slides · Home and Class 13 · Independent study answer

#### SQL3050-5-2 · Patterns

**Format** Multiple choice

What does the underscore match in LIKE '\_a%'?

- **A.** Any number of characters
- **B.** Exactly one character
- **C.** No characters
- **D.** Only a digit

**Correct answer** B. Exactly one character

**Explanation** The underscore matches exactly one character. The second character must be a, and percent allows any suffix.

**Source** Adapted from Oracle Like Operator slides · Home and Class 13 · Independent study answer

#### SQL3050-5-4 · Patterns

**Format** Multiple choice

Which LIKE pattern matches text that ends with the letter y?

- **A.** 'y%'
- **B.** '%y'
- **C.** '%y\_'
- **D.** '\_y%'

**Correct answer** B. '%y'

**Explanation** The percent can match any prefix, including an empty prefix, and y must be the last character.

**Source** Adapted from Oracle Like Operator, slide 5 · Home Assignment 13, item 12 · Independent study answer

#### SQL3050-5-5 · Patterns

**Format** Multiple choice

Which LIKE pattern matches text containing the letter a anywhere?

- **A.** 'a%'
- **B.** '%a'
- **C.** '\_a\_'
- **D.** '%a%'

**Correct answer** D. '%a%'

**Explanation** A percent before and after a allows any number of characters on either side.

**Source** Adapted from Oracle Like Operator, slide 6 · Home Assignment 13, items 10–11 · Independent study answer

#### SQL3050-5-6 · Patterns

**Format** Multiple choice

Given text values 'Ann', 'Sam', 'Mia', and 'a', which value matches LIKE '\_a%' under case-sensitive matching?

- **A.** Sam
- **B.** Ann
- **C.** Mia
- **D.** a

**Correct answer** A. Sam

**Explanation** The underscore consumes exactly one leading character, then a must occur second. Only Sam has a lowercase a in that position.

**Source** Adapted from Oracle Like Operator, slide 6 · Home Assignment 13, item 9 · Class Assignment 13, item 8 · Independent study answer

#### SQL3050-5-7 · Patterns

**Format** Multiple choice

Among ZIP strings '91210', '91120', '91001', and '92111', which pair matches LIKE '9%1\_'?

- **A.** 91120 and 91001
- **B.** 91210 and 91001
- **C.** 91210 and 92111
- **D.** 91120 and 92111

**Correct answer** C. 91210 and 92111

**Explanation** The 9 anchors the start. The underscore consumes exactly the last character, so 1 must be second to last.

**Source** Adapted from Oracle Like Operator, slides 6–7 · Home Assignment 13, items 3 and 13 · Class Assignment 13, item 9 · Independent study answer

#### SQL3050-5-8 · Compound filters

**Format** Multiple choice

EMP (ID, DEPNO, NAME, PHONE) has (1, 20, 'Ravi', '555'), (2, 20, 'Jo', NULL), (3, 10, 'Ana', NULL), and (4, 20, 'Sam', '556'). Which IDs pass WHERE depno = 20 AND (name LIKE 'R%' OR phone IS NULL)?

- **A.** 1 only
- **B.** 1 and 2
- **C.** 1, 2, and 3
- **D.** 1, 2, and 4

**Correct answer** B. 1 and 2

**Explanation** ID 1 matches the name pattern, and ID 2 has a NULL phone. The parentheses apply the same department requirement to both alternatives.

**Source** Adapted from Oracle Like Operator, slides 12–13 · Independent study answer

#### SQL3050-5-9 · Compound filters

**Format** True/False

Without parentheses, Oracle gives AND higher precedence than OR in a WHERE condition.

- **A.** True
- **B.** False

**Correct answer** A. True

**Explanation** For example, A AND B OR C means (A AND B) OR C. Use parentheses to express A AND (B OR C).

**Source** Adapted from Oracle Like Operator, slides 12–13 · Independent study answer

#### SQL3050-5-3 · Predict the result

**Format** Written or result prediction

```text
Table: emp(emp_name VARCHAR2(40), emp_salary NUMBER). Rows: ('Rita', 4000), ('Ravi', 3000), ('Ana', 4500).

SELECT emp_name FROM emp
WHERE emp_salary > 3000 AND emp_name LIKE 'R%';
```

**Model answer**

Rita

**Explanation** Rita satisfies both conditions. Ravi is exactly 3000 and Ana does not start with R.

**Source** Adapted from Oracle Like Operator slides · Home and Class 13 · Independent study answer

#### SQL3050-5-10 · Fill in

**Format** Fill-in

Supply the LIKE pattern for text that has a as its second-to-last character.

**Model answer**

'%a\_'

**Explanation** The percent allows any leading text. The underscore matches exactly one character after a.

**Source** Adapted from Oracle Like Operator, slide 6 · Independent study answer

### Chapter 6 · Oracle SQL functions

#### SQL3050-6-1 · Numeric functions

**Format** Multiple choice

What does SELECT ABS(-131.8) FROM DUAL return?

- **A.** -131.8
- **B.** 132
- **C.** 131.8
- **D.** 131

**Correct answer** C. 131.8

**Explanation** ABS returns a number’s magnitude without its sign.

**Source** Adapted from Oracle SQL Functions slides · Home and Class 14 · Independent study answer

#### SQL3050-6-2 · Text functions

**Format** Multiple choice

What does SELECT LOWER('India') FROM DUAL return?

- **A.** india
- **B.** INDIA
- **C.** India
- **D.** 5

**Correct answer** A. india

**Explanation** LOWER converts letters to lowercase.

**Source** Adapted from Oracle SQL Functions slides · Home and Class 14 · Independent study answer

#### SQL3050-6-3 · Date functions

**Format** Multiple choice

Which Oracle function returns the last day of the month containing a date?

- **A.** CURRENT\_DATE
- **B.** SYSDATE
- **C.** LAST\_DAY
- **D.** ROUND

**Correct answer** C. LAST\_DAY

**Explanation** LAST\_DAY returns the month’s last day for the supplied date.

**Source** Adapted from Oracle SQL Functions slides · Home and Class 14 · Independent study answer

#### SQL3050-6-5 · Text functions

**Format** Multiple choice

What does SELECT INITCAP('oRaCLe sql basics') FROM DUAL return?

- **A.** ORACLE SQL BASICS
- **B.** Oracle SQL basics
- **C.** Oracle Sql Basics
- **D.** oracle sql basics

**Correct answer** C. Oracle Sql Basics

**Explanation** INITCAP capitalizes the first letter of each word and lowercases the other letters.

**Source** Adapted from Oracle SQL Functions, slide 13 · Class Assignment 14, item 10 · Independent study answer

#### SQL3050-6-6 · Text functions

**Format** Multiple choice

In an AL32UTF8 database, the character é (U+00E9) occupies two bytes. What are LENGTH('é ') and LENGTHB('é '), in that order, if the literal ends in one ordinary space?

- **A.** 1, 2
- **B.** 2, 3
- **C.** 3, 2
- **D.** 2, 2

**Correct answer** B. 2, 3

**Explanation** LENGTH counts the character and the trailing space, giving 2. LENGTHB counts two bytes for é and one for the space, giving 3.

**Source** Adapted from Oracle SQL Functions, slide 17 · Home Assignment 14, LENGTH item · Independent study answer

#### SQL3050-6-7 · Numeric functions

**Format** Multiple choice

What does SELECT ROUND(25.125, 2) FROM DUAL return for the Oracle NUMBER literal shown?

- **A.** 25.13
- **B.** 25.12
- **C.** 25.2
- **D.** 25.125

**Correct answer** A. 25.13

**Explanation** ROUND keeps two decimal places. The third decimal digit is 5, so the hundredths digit increases from 2 to 3.

**Source** Adapted from Oracle SQL Functions, slide 11 · Class Assignment 14, ROUND(25.125,2) item · Independent study answer

#### SQL3050-6-8 · Numeric functions

**Format** Multiple choice

What does SELECT POWER(-5, 3) FROM DUAL return?

- **A.** 125
- **B.** -15
- **C.** 243
- **D.** -125

**Correct answer** D. -125

**Explanation** The first argument is the base, and the second is the exponent. An odd integer exponent preserves the negative sign.

**Source** Adapted from Oracle SQL Functions, slide 10 · Home Assignment 14, POWER item · Independent study answer

#### SQL3050-6-9 · Comparison functions

**Format** Multiple choice

What does SELECT GREATEST(14, 70, 10), LEAST(14, 70, 10) FROM DUAL return?

- **A.** 14, 10
- **B.** 70, 10
- **C.** 10, 70
- **D.** 70, 14

**Correct answer** B. 70, 10

**Explanation** GREATEST picks the largest supplied numeric value. LEAST picks the smallest value in the same list.

**Source** Adapted from Oracle SQL Functions, slides 24–25 · Home Assignment 14, GREATEST and LEAST items · Independent study answer

#### SQL3050-6-10 · DUAL

**Format** True/False

SELECT 2 + 3 FROM DUAL returns one row containing 5.

- **A.** True
- **B.** False

**Correct answer** A. True

**Explanation** DUAL provides one row for evaluating a constant expression. It has a single DUMMY column.

**Source** Adapted from Oracle SQL Functions, slide 3 · Home Assignment 14, DUAL item · Independent study answer

#### SQL3050-6-11 · Date functions

**Format** Multiple choice

Which Oracle expression returns the current date and time as TIMESTAMP WITH TIME ZONE in the session time zone?

- **A.** SYSDATE
- **B.** CURRENT\_DATE
- **C.** CURRENT\_TIMESTAMP
- **D.** LAST\_DAY(SYSDATE)

**Correct answer** C. CURRENT\_TIMESTAMP

**Explanation** CURRENT\_TIMESTAMP uses the session time zone. CURRENT\_DATE returns DATE in the session time zone. SYSDATE returns DATE from the database server’s clock.

**Source** Adapted from Oracle SQL Functions, slides 19–21 · Home Assignment 14, current date and time item · Independent study answer

#### SQL3050-6-12 · Date functions

**Format** True/False

CURRENT\_DATE and SYSDATE both return Oracle DATE values, but can show different local times when the session and server use different time zones.

- **A.** True
- **B.** False

**Correct answer** A. True

**Explanation** CURRENT\_DATE uses the session time zone. SYSDATE normally uses the database host’s operating-system clock. Both DATE values contain a time of day.

**Source** Adapted from Oracle SQL Functions, slides 19–20 · Class Assignment 14, today’s date query · Independent study answer

#### SQL3050-6-13 · Date functions

**Format** Multiple choice

In a Gregorian Oracle session, which calendar date does LAST\_DAY(DATE '2024-02-10') return?

- **A.** 2024-02-10
- **B.** 2024-02-28
- **C.** 2024-03-01
- **D.** 2024-02-29

**Correct answer** D. 2024-02-29

**Explanation** LAST\_DAY uses the supplied month. February 2024 has 29 days, and the date literal avoids dependence on the session’s date input format.

**Source** Adapted from Oracle SQL Functions, slide 22 · Home Assignment 14, LAST\_DAY item · Independent study answer

#### SQL3050-6-4 · Predict the result

**Format** Written or result prediction

```text
What does this Oracle query return?

SELECT UPPER('Pam') AS name, POWER(5, 3) AS value FROM DUAL;
```

**Model answer**

```text
NAME | VALUE
PAM  | 125
```

**Explanation** UPPER converts the text to uppercase. POWER(5, 3) computes five cubed. DUAL supplies one row.

**Source** Adapted from Oracle SQL Functions slides · Home and Class 14 · Independent study answer

#### SQL3050-6-14 · Fill in

**Format** Fill-in

What Oracle table has a DUMMY column and one row containing X?

**Model answer**

DUAL

**Explanation** In a query such as SELECT POWER(5, 3) FROM DUAL, the table supplies one row for evaluating the expression.

**Source** Adapted from Oracle SQL Functions, slide 3 · Home Assignment 14, DUAL item · Independent study answer

#### SQL3050-6-15 · Fill in

**Format** Fill-in

Complete the expression that counts bytes in a VARCHAR2 value: \_\_\_(stud\_name).

**Model answer**

LENGTHB

**Explanation** LENGTH counts characters, whereas LENGTHB counts bytes. They can differ for a multibyte character.

**Source** Adapted from Oracle SQL Functions, slide 17 · Independent study answer

### Chapter 7 · Aggregate functions

#### SQL3050-7-1 · Counting

**Format** Multiple choice

Which expression counts every row in a group, including rows with a NULL salary?

- **A.** COUNT(\*)
- **B.** COUNT(salary)
- **C.** SUM(salary)
- **D.** AVG(salary)

**Correct answer** A. COUNT(\*)

**Explanation** COUNT(\*) counts rows. COUNT(salary) counts only rows with a non-null salary.

**Source** Adapted from Oracle Aggregate Functions slides · Employee examples · Independent study answer

#### SQL3050-7-2 · Grouping

**Format** Multiple choice

Which clause creates one group per department when computing average salary?

- **A.** ORDER BY depno
- **B.** WHERE depno
- **C.** GROUP BY depno
- **D.** SELECT DISTINCT salary

**Correct answer** C. GROUP BY depno

**Explanation** GROUP BY depno forms one group for each department number. AVG then runs on each group.

**Source** Adapted from Oracle Aggregate Functions slides · Employee examples · Independent study answer

#### SQL3050-7-3 · Aggregates

**Format** Multiple choice

Which function returns the smallest non-null salary in a group?

- **A.** AVG
- **B.** MIN
- **C.** MAX
- **D.** SUM

**Correct answer** B. MIN

**Explanation** MIN returns the smallest non-null input. MAX returns the largest.

**Source** Adapted from Oracle Aggregate Functions slides · Employee examples · Independent study answer

#### SQL3050-7-5 · Distinct values

**Format** Multiple choice

EMP has DEPNO values 20, 20, 30, NULL, and NULL. How many rows does SELECT DISTINCT depno FROM emp return?

- **A.** 2
- **B.** 3
- **C.** 4
- **D.** 5

**Correct answer** B. 3

**Explanation** DISTINCT returns one row for 20, one for 30, and one for NULL. COUNT(DISTINCT depno) would count only the two distinct non-NULL values.

**Source** Adapted from Oracle Aggregate Functions, slides 5–6 · Independent study answer

#### SQL3050-7-6 · Distinct values

**Format** Multiple choice

EMP (JOB, SALARY) has ('Staff', 100), ('Staff', 100), ('Staff', 200), and ('Clerk', 100). How many rows does SELECT DISTINCT job, salary FROM emp return?

- **A.** 1
- **B.** 2
- **C.** 3
- **D.** 4

**Correct answer** C. 3

**Explanation** The selected pair determines duplication. Only the two identical Staff/100 rows collapse into one.

**Source** Adapted from Oracle Aggregate Functions, slides 5–6 · Independent study answer

#### SQL3050-7-7 · Aggregates

**Format** Multiple choice

EMP has salaries 100, 300, and NULL. What does SELECT SUM(salary), AVG(salary), MAX(salary) FROM emp return?

- **A.** 400, 200, 300
- **B.** 400, 133.33, 300
- **C.** 400, 200, NULL
- **D.** NULL, NULL, NULL

**Correct answer** A. 400, 200, 300

**Explanation** The aggregates ignore NULL. The sum is 400, the average divides 400 by two, and 300 is the highest value.

**Source** Adapted from Oracle Aggregate Functions, slides 12, 14–15 · Independent study answer

#### SQL3050-7-8 · Grouping

**Format** Multiple choice

EMP (DEPNO, SALARY) has (10, 100), (10, 200), (20, NULL), and (30, 400). What does SELECT depno, SUM(salary) FROM emp GROUP BY depno ORDER BY depno return?

- **A.** (10, 300), (30, 400)
- **B.** (10, 300), (20, 0), (30, 400)
- **C.** (10, 100), (10, 200), (20, NULL), (30, 400)
- **D.** (10, 300), (20, NULL), (30, 400)

**Correct answer** D. (10, 300), (20, NULL), (30, 400)

**Explanation** Department 10 totals 300, department 20 has no non-NULL input so SUM is NULL, and department 30 totals 400. ORDER BY sorts the department numbers.

**Source** Adapted from Oracle Aggregate Functions, slides 7 and 13 · Independent study answer

#### SQL3050-7-9 · Grouping

**Format** True/False

Oracle requires GROUP BY in SELECT SUM(salary), MAX(salary) FROM emp.

- **A.** True
- **B.** False

**Correct answer** B. False

**Explanation** Both aggregates summarize the same full result. Add GROUP BY to return summaries per group, such as one row per department.

**Source** Adapted from Oracle Aggregate Functions, slides 8 and 14–15 · Independent study answer

#### SQL3050-7-4 · Predict the result

**Format** Written or result prediction

```text
Table: employee(depno NUMBER, salary NUMBER). Rows: (10, 1000), (10, NULL), (20, 3000).

SELECT depno, COUNT(*) AS rows_in_group, COUNT(salary) AS salaries
FROM employee GROUP BY depno ORDER BY depno;
```

**Model answer**

```text
DEPNO | ROWS_IN_GROUP | SALARIES
10    | 2             | 1
20    | 1             | 1
```

**Explanation** COUNT(\*) counts all rows in the department. COUNT(salary) ignores the NULL salary.

**Source** Adapted from Oracle Aggregate Functions slides · Employee examples · Independent study answer

#### SQL3050-7-10 · Fill in

**Format** Fill-in

Fill the blank to return each unique department and job pair: SELECT \_\_\_ depno, job FROM emp.

**Model answer**

DISTINCT

**Explanation** DISTINCT applies to the selected row as a whole, including both columns.

**Source** Adapted from Oracle Aggregate Functions, slides 5–6 · Independent study answer

## Write SQL drills

These exercises are ungraded. The shared table definitions and sample rows are listed below the drills.

### SQL-WRITE-1 · Compound WHERE and LIKE

Return emp\_id and emp\_name for employees in department 20 whose name starts with R or whose phone is missing. Sort by emp\_id.

**Practice tables** `EMP_PRACTICE`

**Model query**

```sql
SELECT emp_id, emp_name
FROM EMP_PRACTICE
WHERE dept_id = 20
  AND (emp_name LIKE 'R%' OR phone IS NULL)
ORDER BY emp_id;
```

**Explanation** Group the two alternatives so the department filter applies to both. Without parentheses, the OR also admits Rina and Leo because their phones are NULL.

**Expected rows**

| EMP\_ID | EMP\_NAME |
| --- | --- |
| 101 | Rita |
| 102 | Ravi |
| 103 | Ana |

**Source** Adapted from Oracle Like Operator slides and Assignments 11 and 13 · Independent Oracle SQL model

### SQL-WRITE-2 · SELECT and WHERE

Return all columns for department 40.

**Practice tables** `DEPT_PRACTICE`

**Model query**

```sql
SELECT * FROM DEPT_PRACTICE WHERE dept_id = 40;
```

**Explanation** The asterisk selects every column. The WHERE clause limits the result to department 40.

**Expected rows**

| DEPT\_ID | DEPT\_NAME |
| --- | --- |
| 40 | Support |

**Source** Adapted from Home Assignment 10-2 · Independent Oracle SQL model

### SQL-WRITE-3 · Comparison and ordering

Return stud\_name and zip for students other than student 110. Sort in ascending order by stud\_id.

**Practice tables** `STUD_PRACTICE`

**Model query**

```sql
SELECT stud_name, zip
FROM STUD_PRACTICE
WHERE stud_id <> 110
ORDER BY stud_id;
```

**Explanation** The inequality excludes student 110. Oracle can sort by stud\_id even when it is not part of this SELECT list.

**Expected rows**

| STUD\_NAME | ZIP |
| --- | --- |
| Marty | 91006 |
| Jo | 91001 |

**Source** Adapted from Comparison Operators slides and Class Assignment 12 · Independent Oracle SQL model

### SQL-WRITE-4 · Targeted UPDATE

Change only student 203’s ZIP code to 91007 and remove their phone number. Write the UPDATE statement.

**Practice tables** `STUD_PRACTICE`

**Model query**

```sql
UPDATE STUD_PRACTICE
SET zip = '91007', phone = NULL
WHERE stud_id = 203;
```

**Explanation** The primary key in WHERE limits the change to one row. The missing phone is NULL. The ZIP code is text in this schema.

**One row updated**

| STUD\_ID | FIELD | BEFORE | AFTER |
| --- | --- | --- | --- |
| 203 | ZIP | 91001 | 91007 |
| 203 | PHONE | 555-0203 | NULL |

**Source** Adapted from SQL Commands slides and Class Assignment 12 · Independent Oracle SQL model

### SQL-WRITE-5 · Targeted DELETE

Delete employees in department 40 who have no phone number. Leave employees in other departments alone.

**Practice tables** `EMP_PRACTICE`

**Model query**

```sql
DELETE FROM EMP_PRACTICE
WHERE dept_id = 40 AND phone IS NULL;
```

**Explanation** Both conditions must be true. Use IS NULL for a missing phone. Only Leo satisfies both conditions.

**One row deleted**

| EMP\_ID | EMP\_NAME | DEPT\_ID | PHONE | AFTER |
| --- | --- | --- | --- | --- |
| 106 | Leo | 40 | NULL | Row removed |

**Source** Adapted from SQL Commands and Comparison Operators slides · Independent Oracle SQL model

### SQL-WRITE-6 · INSERT

Add student 204, Mei, ZIP 91007, with no phone number.

**Practice tables** `STUD_PRACTICE`

**Model query**

```sql
INSERT INTO STUD_PRACTICE (stud_id, stud_name, zip, phone)
VALUES (204, 'Mei', '91007', NULL);
```

**Explanation** List the columns explicitly so each value has a clear destination. Student 204 is a new primary key.

**One row inserted**

| STUD\_ID | STUD\_NAME | ZIP | PHONE |
| --- | --- | --- | --- |
| 204 | Mei | 91007 | NULL |

**Source** Adapted from SQL Commands slides and Home Assignment 10 · Independent Oracle SQL model

### SQL-WRITE-7 · CREATE TABLE

Create an empty STUD\_CONTACT\_PRACTICE table. Use a numeric stud\_id with up to four digits as the primary key, a required stud\_name up to 40 characters, and an optional stud\_dob date.

**Model query**

```sql
CREATE TABLE STUD_CONTACT_PRACTICE (
  stud_id NUMBER(4) PRIMARY KEY,
  stud_name VARCHAR2(40) NOT NULL,
  stud_dob DATE
);
```

**Explanation** The primary key is unique and cannot be NULL. NOT NULL makes the name required. The date is optional. This creates a separate table and does not change STUD\_PRACTICE.

**Expected columns and constraints**

| COLUMN | TYPE | CONSTRAINT |
| --- | --- | --- |
| STUD\_ID | NUMBER(4) | PRIMARY KEY |
| STUD\_NAME | VARCHAR2(40) | NOT NULL |
| STUD\_DOB | DATE | Nullable |

**Source** Adapted from Data Types and Tables slides and Home Assignment 9-1 · Independent Oracle SQL model

### SQL-WRITE-8 · Predict scalar function results

Write a query on DUAL returning UPPER('Pam') as NAME, POWER(5, 3) as VALUE, and the last day of February 2025 as MONTH\_END in YYYY-MM-DD format. Predict its one output row.

**Model query**

```sql
SELECT UPPER('Pam') AS name,
       POWER(5, 3) AS value,
       TO_CHAR(LAST_DAY(DATE '2025-02-10'), 'YYYY-MM-DD') AS month_end
FROM DUAL;
```

**Explanation** DUAL supplies one row. The date literal keeps the result independent of today’s date. The expected output assumes the Gregorian calendar.

**Expected row**

| NAME | VALUE | MONTH\_END |
| --- | --- | --- |
| PAM | 125 | 2025-02-28 |

**Source** Adapted from Oracle SQL Functions slides and Assignment 14 · Independent Oracle SQL model

### SQL-WRITE-9 · Predict grouped results

Write a query returning one row per dept\_id with a row count, count of non-NULL salaries, and total salary. Order by dept\_id and predict the results.

**Practice tables** `EMP_PRACTICE`

**Model query**

```sql
SELECT dept_id, COUNT(*) AS row_count,
       COUNT(salary) AS salary_count, SUM(salary) AS total_salary
FROM EMP_PRACTICE
GROUP BY dept_id
ORDER BY dept_id;
```

**Explanation** COUNT(\*) includes Ana even though her salary is missing. COUNT(salary) and SUM(salary) ignore NULL, and equal salary values still count separately.

**Expected rows**

| DEPT\_ID | ROW\_COUNT | SALARY\_COUNT | TOTAL\_SALARY |
| --- | --- | --- | --- |
| 10 | 2 | 2 | 8000 |
| 20 | 4 | 3 | 10000 |
| 40 | 1 | 1 | 2500 |

**Source** Adapted from Oracle Aggregate Functions slides and Employee examples · Independent Oracle SQL model

## Write SQL practice schema

[Setup script](../sql/oracle-practice-setup.sql) · [Reset script](../sql/oracle-practice-reset.sql)

### DEPT_PRACTICE

| Column | Definition |
| --- | --- |
| dept\_id | NUMBER(3) PRIMARY KEY |
| dept\_name | VARCHAR2(30) NOT NULL |

**Sample rows**

| dept\_id | dept\_name |
| --- | --- |
| 10 | Sales |
| 20 | Engineering |
| 40 | Support |

### EMP_PRACTICE

| Column | Definition |
| --- | --- |
| emp\_id | NUMBER(4) PRIMARY KEY |
| emp\_name | VARCHAR2(40) NOT NULL |
| dept\_id | NUMBER(3) NOT NULL REFERENCES DEPT\_PRACTICE(dept\_id) |
| salary | NUMBER(8,2) |
| phone | VARCHAR2(20) |

**Sample rows**

| emp\_id | emp\_name | dept\_id | salary | phone |
| --- | --- | --- | --- | --- |
| 101 | Rita | 20 | 4000 | 555-0101 |
| 102 | Ravi | 20 | 3000 | 555-0102 |
| 103 | Ana | 20 | NULL | NULL |
| 104 | Rina | 10 | 4000 | NULL |
| 105 | Pam | 10 | 4000 | 555-0105 |
| 106 | Leo | 40 | 2500 | NULL |
| 107 | Maya | 20 | 3000 | 555-0107 |

### STUD_PRACTICE

| Column | Definition |
| --- | --- |
| stud\_id | NUMBER(4) PRIMARY KEY |
| stud\_name | VARCHAR2(40) NOT NULL |
| zip | VARCHAR2(5) |
| phone | VARCHAR2(20) |

**Sample rows**

| stud\_id | stud\_name | zip | phone |
| --- | --- | --- | --- |
| 109 | Marty | 91006 | NULL |
| 110 | Sam | 91006 | 555-0110 |
| 203 | Jo | 91001 | 555-0203 |
