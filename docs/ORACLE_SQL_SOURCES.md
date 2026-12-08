# CIS 3050 Oracle SQL source map

**Final-Exam-Format.docx** lists an in-person final on Monday, December 14, 5–7 p.m. The course uses December 14, 2026. The guide specifies 35 questions, objective formats and written queries. Its printed ranges both include Question 23. The 22 objective / 13 written split follows the stated weights and is provisional. This starter does not simulate that mixed-format exam.

| Exam topic | Supplied material | Starter coverage |
| --- | --- | --- |
| SQL statement types | SQL Commands slides and Home Assignment 9 answer sheets | DDL and DML |
| Data types and creating tables | Data Types and Tables slides and Home Assignments 9-1 and 9-2 | VARCHAR2, NUMBER, DATE, primary keys, CREATE TABLE and ALTER TABLE |
| SQL commands | SQL Commands slides and Home Assignments 10-1 and 10-2 | SELECT, WHERE, INSERT, UPDATE and DELETE |
| Comparison operators | Comparison Operators slides, Home Assignment 11 and Class Assignment 12 | Inequality, IN, IS NULL and ORDER BY |
| LIKE | Oracle Like Operator slides and both Assignment 13 RTF answer sheets | Percent and underscore wildcards, compound filters |
| Scalar functions | Oracle SQL Functions slides and both Assignment 14 answer sheets | DUAL, ABS, POWER, ROUND, LOWER, UPPER, LENGTH, LAST_DAY |
| Aggregates | Oracle Aggregate Functions slides, including the Employee examples | COUNT, SUM, AVG, MIN and GROUP BY |

Class Assignment 12 alternates between `id` and `stud_id`. Each adapted exercise supplies the schema or input rows it needs and uses those names consistently. Example rows are independently written where needed. The starter items are adaptations, with independently written explanations and model answers. The supplied assignment solutions serve as references. No graded quiz export or official final key was supplied.

## Write SQL drill

The drill adapts the department lookup, student comparison, table creation, scalar functions, and grouped counts from the starter recall set. It adds a compound filter, targeted update and delete, and an insert. The existing recall prompts remain available through their chapter study materials. The shared student schema consistently uses `stud_id`.

Use a practice schema in Oracle APEX or Oracle FreeSQL. In APEX, open **SQL Workshop → SQL Scripts → Upload**, select [the setup script](../sql/oracle-practice-setup.sql), then run it once with **Run → Run Now**. Use **SQL Commands** to run individual queries. In FreeSQL, paste and run the setup script in a worksheet. The offline app can download both scripts from **Write SQL → Run queries in Oracle (optional)**.

Run [the reset script](../sql/oracle-practice-reset.sql) between mutation exercises in the same schema. It replaces the rows in `EMP_PRACTICE`, `DEPT_PRACTICE`, and `STUD_PRACTICE`, then commits. Finish or roll back any open exercise transaction first. If you created `STUD_CONTACT_PRACTICE` in the CREATE TABLE exercise, use `DROP TABLE STUD_CONTACT_PRACTICE;` before repeating that exercise. The scalar model's fixed date output assumes a Gregorian Oracle session.
