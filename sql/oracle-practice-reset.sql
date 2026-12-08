-- Replaces the sample rows in the three SmartPrep practice tables only.
DELETE FROM STUD_PRACTICE;
DELETE FROM EMP_PRACTICE;
DELETE FROM DEPT_PRACTICE;
INSERT INTO DEPT_PRACTICE (dept_id, dept_name) VALUES (10, 'Sales');
INSERT INTO DEPT_PRACTICE (dept_id, dept_name) VALUES (20, 'Engineering');
INSERT INTO DEPT_PRACTICE (dept_id, dept_name) VALUES (40, 'Support');
INSERT INTO EMP_PRACTICE (emp_id, emp_name, dept_id, salary, phone) VALUES (101, 'Rita', 20, 4000, '555-0101');
INSERT INTO EMP_PRACTICE (emp_id, emp_name, dept_id, salary, phone) VALUES (102, 'Ravi', 20, 3000, '555-0102');
INSERT INTO EMP_PRACTICE (emp_id, emp_name, dept_id, salary, phone) VALUES (103, 'Ana', 20, NULL, NULL);
INSERT INTO EMP_PRACTICE (emp_id, emp_name, dept_id, salary, phone) VALUES (104, 'Rina', 10, 4000, NULL);
INSERT INTO EMP_PRACTICE (emp_id, emp_name, dept_id, salary, phone) VALUES (105, 'Pam', 10, 4000, '555-0105');
INSERT INTO EMP_PRACTICE (emp_id, emp_name, dept_id, salary, phone) VALUES (106, 'Leo', 40, 2500, NULL);
INSERT INTO EMP_PRACTICE (emp_id, emp_name, dept_id, salary, phone) VALUES (107, 'Maya', 20, 3000, '555-0107');
INSERT INTO STUD_PRACTICE (stud_id, stud_name, zip, phone) VALUES (109, 'Marty', '91006', NULL);
INSERT INTO STUD_PRACTICE (stud_id, stud_name, zip, phone) VALUES (110, 'Sam', '91006', '555-0110');
INSERT INTO STUD_PRACTICE (stud_id, stud_name, zip, phone) VALUES (203, 'Jo', '91001', '555-0203');
COMMIT;
