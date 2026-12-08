-- Run once in your Oracle practice schema.
CREATE TABLE DEPT_PRACTICE (
  dept_id NUMBER(3) PRIMARY KEY,
  dept_name VARCHAR2(30) NOT NULL
);
CREATE TABLE EMP_PRACTICE (
  emp_id NUMBER(4) PRIMARY KEY,
  emp_name VARCHAR2(40) NOT NULL,
  dept_id NUMBER(3) NOT NULL REFERENCES DEPT_PRACTICE(dept_id),
  salary NUMBER(8,2),
  phone VARCHAR2(20)
);
CREATE TABLE STUD_PRACTICE (
  stud_id NUMBER(4) PRIMARY KEY,
  stud_name VARCHAR2(40) NOT NULL,
  zip VARCHAR2(5),
  phone VARCHAR2(20)
);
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
