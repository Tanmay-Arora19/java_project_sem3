import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * DatabaseManager - Handles all JDBC Relational Database operations.
 *
 * Concepts implemented (strictly matching Course Handout Lectures 34-42):
 * 1. JDBC Architecture, Driver loading (Class.forName), URL, DriverManager, Connection
 * 2. Relational SQL schema with Primary Keys and Foreign Keys
 * 3. Statement & PreparedStatement (executeQuery, executeUpdate, ? parameter binding, SQL injection safety)
 * 4. Basic resource management using try-with-resources
 * 5. Complete CRUD (Create, Read, Update, Delete)
 * 6. ResultSet processing: cursor iteration (rs.next()), typed getters, and Java-object mapping
 */
public class DatabaseManager {
    private static final String JDBC_DRIVER = "org.sqlite.JDBC";
    private static final String DB_URL = "jdbc:sqlite:students.db";

    private static boolean driverLoaded = false;

    /**
     * Loads the JDBC Driver and creates relational tables if they do not exist.
     */
    public static void initializeDatabase() throws SQLException {
        loadDriver();

        // try-with-resources ensures Connection and Statement close automatically
        try (Connection conn = getConnection();
             Statement stmt = conn.createStatement()) {

            // Enable Foreign Key support in SQLite
            stmt.executeUpdate("PRAGMA foreign_keys = ON");

            // Table 1: subjects (Stores subject names with auto-increment Primary Key)
            String createSubjectsTable =
                    "CREATE TABLE IF NOT EXISTS subjects ("
                    + "subject_id INTEGER PRIMARY KEY AUTOINCREMENT, "
                    + "subject_name TEXT NOT NULL UNIQUE"
                    + ")";
            stmt.executeUpdate(createSubjectsTable);

            // Table 2: students (Stores student roll number as Primary Key and name)
            String createStudentsTable =
                    "CREATE TABLE IF NOT EXISTS students ("
                    + "roll_number INTEGER PRIMARY KEY, "
                    + "name TEXT NOT NULL"
                    + ")";
            stmt.executeUpdate(createStudentsTable);

            // Table 3: student_marks (Relational junction table linking students & subjects via Foreign Keys)
            String createMarksTable =
                    "CREATE TABLE IF NOT EXISTS student_marks ("
                    + "roll_number INTEGER NOT NULL, "
                    + "subject_id INTEGER NOT NULL, "
                    + "marks INTEGER NOT NULL, "
                    + "PRIMARY KEY (roll_number, subject_id), "
                    + "FOREIGN KEY (roll_number) REFERENCES students(roll_number) ON DELETE CASCADE, "
                    + "FOREIGN KEY (subject_id) REFERENCES subjects(subject_id) ON DELETE CASCADE"
                    + ")";
            stmt.executeUpdate(createMarksTable);
        }
    }

    private static void loadDriver() throws SQLException {
        if (driverLoaded) return;
        try {
            Class.forName(JDBC_DRIVER);
            driverLoaded = true;
        } catch (ClassNotFoundException e) {
            throw new SQLException("SQLite JDBC Driver not found on classpath: " + e.getMessage(), e);
        }
    }

    /**
     * Establishes a JDBC Connection via DriverManager using DB_URL.
     */
    public static Connection getConnection() throws SQLException {
        loadDriver();
        Connection conn = DriverManager.getConnection(DB_URL);
        try (Statement stmt = conn.createStatement()) {
            stmt.executeUpdate("PRAGMA foreign_keys = ON");
        }
        return conn;
    }

    // =========================================================================
    // CREATE & READ FOR SUBJECTS
    // =========================================================================

    /**
     * CREATE: Inserts a new subject using PreparedStatement (? parameter binding).
     */
    public static void addSubject(String subjectName) throws SQLException {
        String sql = "INSERT OR IGNORE INTO subjects (subject_name) VALUES (?)";
        try (Connection conn = getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, subjectName);
            ps.executeUpdate();
        }
    }

    /**
     * Replaces all subjects in the database (used during initial setup/reset).
     */
    public static void saveSubjects(List<String> subjectNames) throws SQLException {
        try (Connection conn = getConnection();
             Statement stmt = conn.createStatement()) {
            stmt.executeUpdate("DELETE FROM student_marks");
            stmt.executeUpdate("DELETE FROM subjects");
        }
        for (String name : subjectNames) {
            addSubject(name);
        }
    }

    /**
     * READ: Loads all subjects from database using Statement and ResultSet cursor iteration.
     */
    public static ArrayList<String> loadSubjects() throws SQLException {
        ArrayList<String> subjectList = new ArrayList<>();
        String sql = "SELECT subject_name FROM subjects ORDER BY subject_id ASC";

        try (Connection conn = getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {

            while (rs.next()) {
                subjectList.add(rs.getString("subject_name"));
            }
        }
        return subjectList;
    }

    // =========================================================================
    // CRUD FOR STUDENTS & MARKS (Create, Read, Update, Delete)
    // =========================================================================

    /**
     * CREATE: Inserts a new student and their subject marks using PreparedStatement.
     */
    public static void insertStudent(int rollNumber, String name, Map<String, Integer> marksMap) throws SQLException {
        String insertStudentSql = "INSERT INTO students (roll_number, name) VALUES (?, ?)";
        String selectSubjectIdSql = "SELECT subject_id FROM subjects WHERE subject_name = ?";
        String insertMarkSql = "INSERT INTO student_marks (roll_number, subject_id, marks) VALUES (?, ?, ?)";

        try (Connection conn = getConnection()) {
            // 1. Insert student row
            try (PreparedStatement psStudent = conn.prepareStatement(insertStudentSql)) {
                psStudent.setInt(1, rollNumber);
                psStudent.setString(2, name);
                psStudent.executeUpdate();
            }

            // 2. Insert each subject mark row
            for (Map.Entry<String, Integer> entry : marksMap.entrySet()) {
                int subjectId = getOrCreateSubjectId(conn, selectSubjectIdSql, entry.getKey());
                try (PreparedStatement psMark = conn.prepareStatement(insertMarkSql)) {
                    psMark.setInt(1, rollNumber);
                    psMark.setInt(2, subjectId);
                    psMark.setInt(3, entry.getValue());
                    psMark.executeUpdate();
                }
            }
        }
    }

    /**
     * READ ALL (ResultSet -> Java-Object Mapping):
     * Reads all students and maps each database row into a Student Java object.
     */
    public static ArrayList<StudentPerformanceAnalytics.Student> loadAllStudents() throws SQLException {
        ArrayList<StudentPerformanceAnalytics.Student> studentList = new ArrayList<>();

        String selectStudentsSql = "SELECT roll_number, name FROM students ORDER BY roll_number ASC";
        String selectMarksSql =
                "SELECT sub.subject_name, sm.marks "
                + "FROM student_marks sm "
                + "JOIN subjects sub ON sm.subject_id = sub.subject_id "
                + "WHERE sm.roll_number = ?";

        try (Connection conn = getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rsStudents = stmt.executeQuery(selectStudentsSql)) {

            while (rsStudents.next()) {
                // Typed getters
                int roll = rsStudents.getInt("roll_number");
                String name = rsStudents.getString("name");

                // Load subject marks for this student using PreparedStatement
                HashMap<String, Integer> marks = new HashMap<>();
                try (PreparedStatement psMarks = conn.prepareStatement(selectMarksSql)) {
                    psMarks.setInt(1, roll);
                    try (ResultSet rsMarks = psMarks.executeQuery()) {
                        while (rsMarks.next()) {
                            String subjectName = rsMarks.getString("subject_name");
                            int markValue = rsMarks.getInt("marks");
                            marks.put(subjectName, markValue);
                        }
                    }
                }

                // Java-object mapping: creating Student instance from database values
                studentList.add(new StudentPerformanceAnalytics.Student(roll, name, marks));
            }
        }
        return studentList;
    }

    /**
     * READ ONE: Finds a student by roll number using PreparedStatement.
     */
    public static StudentPerformanceAnalytics.Student findStudentByRoll(int rollNumber) throws SQLException {
        String selectStudentSql = "SELECT roll_number, name FROM students WHERE roll_number = ?";
        String selectMarksSql =
                "SELECT sub.subject_name, sm.marks "
                + "FROM student_marks sm "
                + "JOIN subjects sub ON sm.subject_id = sub.subject_id "
                + "WHERE sm.roll_number = ?";

        try (Connection conn = getConnection();
             PreparedStatement psStudent = conn.prepareStatement(selectStudentSql)) {

            psStudent.setInt(1, rollNumber);
            try (ResultSet rsStudent = psStudent.executeQuery()) {
                if (!rsStudent.next()) {
                    return null;
                }

                int roll = rsStudent.getInt("roll_number");
                String name = rsStudent.getString("name");
                HashMap<String, Integer> marks = new HashMap<>();

                try (PreparedStatement psMarks = conn.prepareStatement(selectMarksSql)) {
                    psMarks.setInt(1, roll);
                    try (ResultSet rsMarks = psMarks.executeQuery()) {
                        while (rsMarks.next()) {
                            marks.put(rsMarks.getString("subject_name"), rsMarks.getInt("marks"));
                        }
                    }
                }

                return new StudentPerformanceAnalytics.Student(roll, name, marks);
            }
        }
    }

    /**
     * UPDATE: Updates an existing student's name and marks using PreparedStatement.
     */
    public static boolean updateStudent(int rollNumber, String newName, Map<String, Integer> newMarks) throws SQLException {
        String updateStudentSql = "UPDATE students SET name = ? WHERE roll_number = ?";
        String selectSubjectIdSql = "SELECT subject_id FROM subjects WHERE subject_name = ?";
        String updateMarkSql = "UPDATE student_marks SET marks = ? WHERE roll_number = ? AND subject_id = ?";
        String insertMarkSql = "INSERT INTO student_marks (roll_number, subject_id, marks) VALUES (?, ?, ?)";

        try (Connection conn = getConnection()) {
            int rowsAffected;
            try (PreparedStatement psStudent = conn.prepareStatement(updateStudentSql)) {
                psStudent.setString(1, newName);
                psStudent.setInt(2, rollNumber);
                rowsAffected = psStudent.executeUpdate();
            }

            if (rowsAffected == 0) {
                return false;
            }

            for (Map.Entry<String, Integer> entry : newMarks.entrySet()) {
                int subjectId = getOrCreateSubjectId(conn, selectSubjectIdSql, entry.getKey());
                int updatedRows;
                try (PreparedStatement psUpdate = conn.prepareStatement(updateMarkSql)) {
                    psUpdate.setInt(1, entry.getValue());
                    psUpdate.setInt(2, rollNumber);
                    psUpdate.setInt(3, subjectId);
                    updatedRows = psUpdate.executeUpdate();
                }

                // If student did not previously have a row for a newly added subject, insert it
                if (updatedRows == 0) {
                    try (PreparedStatement psInsert = conn.prepareStatement(insertMarkSql)) {
                        psInsert.setInt(1, rollNumber);
                        psInsert.setInt(2, subjectId);
                        psInsert.setInt(3, entry.getValue());
                        psInsert.executeUpdate();
                    }
                }
            }
            return true;
        }
    }

    /**
     * DELETE: Removes a student record by roll number using PreparedStatement.
     * Related marks in student_marks are removed automatically via ON DELETE CASCADE.
     */
    public static boolean deleteStudent(int rollNumber) throws SQLException {
        String deleteStudentSql = "DELETE FROM students WHERE roll_number = ?";
        try (Connection conn = getConnection();
             PreparedStatement ps = conn.prepareStatement(deleteStudentSql)) {
            ps.setInt(1, rollNumber);
            int rowsAffected = ps.executeUpdate();
            return rowsAffected > 0;
        }
    }

    /**
     * Synchronizes a full list of subjects and students into the database.
     */
    public static void replaceAllData(List<String> subjectNames, List<StudentPerformanceAnalytics.Student> studentList) throws SQLException {
        try (Connection conn = getConnection();
             Statement stmt = conn.createStatement()) {
            stmt.executeUpdate("DELETE FROM student_marks");
            stmt.executeUpdate("DELETE FROM students");
            stmt.executeUpdate("DELETE FROM subjects");
        }

        for (String sub : subjectNames) {
            addSubject(sub);
        }

        for (StudentPerformanceAnalytics.Student s : studentList) {
            HashMap<String, Integer> map = new HashMap<>();
            for (String sub : subjectNames) {
                map.put(sub, s.getMarksOrDefault(sub, 0));
            }
            insertStudent(s.getRollNumber(), s.getName(), map);
        }
    }

    private static int getOrCreateSubjectId(Connection conn, String selectSql, String subjectName) throws SQLException {
        try (PreparedStatement ps = conn.prepareStatement(selectSql)) {
            ps.setString(1, subjectName);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return rs.getInt("subject_id");
                }
            }
        }

        String insertSubSql = "INSERT INTO subjects (subject_name) VALUES (?)";
        try (PreparedStatement psInsert = conn.prepareStatement(insertSubSql)) {
            psInsert.setString(1, subjectName);
            psInsert.executeUpdate();
        }

        try (PreparedStatement ps = conn.prepareStatement(selectSql)) {
            ps.setString(1, subjectName);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return rs.getInt("subject_id");
                }
            }
        }
        throw new SQLException("Could not resolve subject_id for: " + subjectName);
    }
}
