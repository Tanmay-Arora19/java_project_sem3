import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpServer;

import java.io.*;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.sql.SQLException;
import java.util.*;

/**
 * WebBridge - Lightweight HTTP Server for Student Performance Analytics Tool
 *
 * Connects the HTML/CSS/JS Web Dashboard directly with the Java JDBC Backend:
 * 1. Serves static web assets (HTML, CSS, JS, Images) on http://localhost:8080
 * 2. Exposes REST endpoints backed by DatabaseManager (JDBC + SQLite)
 * 3. Keeps 'students.txt' and 'students_backup.txt' synchronized with 'students.db'
 *
 * Requires NO external web frameworks - uses standard JDK HttpServer & java.sql.*.
 */
public class WebBridge {
    private static final int PORT = 8080;
    private static final String DATA_FILE = "students.txt";
    private static final String BACKUP_FILE = "students_backup.txt";
    private static boolean dbConnected = false;

    public static void main(String[] args) throws IOException {
        initStorage();

        HttpServer server = HttpServer.create(new InetSocketAddress(PORT), 0);

        // API Endpoints
        server.createContext("/api/status", new StatusHandler());
        server.createContext("/api/data", new DataHandler());
        server.createContext("/api/student/create", new CreateStudentHandler());
        server.createContext("/api/student/update", new UpdateStudentHandler());
        server.createContext("/api/student/delete", new DeleteStudentHandler());
        server.createContext("/api/subject/add", new AddSubjectHandler());
        server.createContext("/api/save", new SaveHandler());

        // Static Web Files Handler
        server.createContext("/", new StaticFileHandler());

        server.setExecutor(null);
        System.out.println("======================================================");
        System.out.println("  STUDENT PERFORMANCE ANALYTICS - JDBC WEB BRIDGE     ");
        System.out.println("======================================================");
        System.out.println("Server started successfully!");
        System.out.println("Open your browser at: http://localhost:" + PORT);
        System.out.println("JDBC Status         : " + (dbConnected ? "CONNECTED (jdbc:sqlite:students.db)" : "FILE FALLBACK"));
        System.out.println("Backup Data File    : " + new File(DATA_FILE).getAbsolutePath());
        System.out.println("Press Ctrl+C to stop the server.");
        System.out.println("======================================================");
        server.start();
    }

    private static void initStorage() {
        try {
            DatabaseManager.initializeDatabase();
            dbConnected = true;

            // If DB is empty and students.txt exists, import records into SQLite
            ArrayList<String> dbSubjects = DatabaseManager.loadSubjects();
            ArrayList<StudentPerformanceAnalytics.Student> dbStudents = DatabaseManager.loadAllStudents();
            if (dbSubjects.isEmpty() && dbStudents.isEmpty() && new File(DATA_FILE).exists()) {
                ArrayList<String> fileSubjects = new ArrayList<>();
                ArrayList<StudentPerformanceAnalytics.Student> fileStudents = readFromFile(fileSubjects);
                if (!fileSubjects.isEmpty() || !fileStudents.isEmpty()) {
                    DatabaseManager.replaceAllData(fileSubjects, fileStudents);
                    System.out.println("[WebBridge][JDBC] Imported existing records from students.txt into students.db");
                }
            }
        } catch (SQLException | IOException e) {
            dbConnected = false;
            System.out.println("[WebBridge][JDBC Warning] " + e.getMessage());
        }
    }

    private static void setCorsHeaders(HttpExchange exchange) {
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type");
    }

    // Status API
    static class StatusHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            setCorsHeaders(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }
            String json = "{\"status\":\"online\","
                    + "\"server\":\"Java Built-in HttpServer\","
                    + "\"port\":" + PORT + ","
                    + "\"jdbcConnected\":" + dbConnected + ","
                    + "\"driver\":\"org.sqlite.JDBC\","
                    + "\"url\":\"jdbc:sqlite:students.db\"}";
            sendResponse(exchange, 200, "application/json", json);
        }
    }

    // Read API (Loads via JDBC ResultSet -> Java-Object Mapping -> JSON)
    static class DataHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            setCorsHeaders(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            ArrayList<String> subjects = new ArrayList<>();
            ArrayList<StudentPerformanceAnalytics.Student> students = new ArrayList<>();

            if (dbConnected) {
                try {
                    subjects = DatabaseManager.loadSubjects();
                    students = DatabaseManager.loadAllStudents();
                } catch (SQLException e) {
                    System.out.println("[WebBridge][JDBC Error] Read failed: " + e.getMessage());
                    students = readFromFile(subjects);
                }
            } else {
                students = readFromFile(subjects);
            }

            String json = buildDataJson(subjects, students);
            sendResponse(exchange, 200, "application/json", json);
        }
    }

    // Create Student API (JDBC PreparedStatement INSERT)
    static class CreateStudentHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            setCorsHeaders(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }
            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendResponse(exchange, 405, "application/json", "{\"error\":\"Method not allowed\"}");
                return;
            }

            String body = readRequestBody(exchange);
            try {
                ParsedStudentPayload payload = parseStudentPayload(body);
                if (dbConnected) {
                    if (DatabaseManager.findStudentByRoll(payload.roll) != null) {
                        sendResponse(exchange, 409, "application/json", "{\"error\":\"Roll number already exists in database.\"}");
                        return;
                    }
                    DatabaseManager.insertStudent(payload.roll, payload.name, payload.marks);
                    syncDbToFiles();
                    System.out.println("[WebBridge][JDBC] CREATE student Roll=" + payload.roll + " (" + payload.name + ")");
                }
                sendResponse(exchange, 200, "application/json", "{\"status\":\"success\",\"operation\":\"CREATE\"}");
            } catch (Exception e) {
                sendResponse(exchange, 400, "application/json", "{\"error\":\"" + escapeJson(e.getMessage()) + "\"}");
            }
        }
    }

    // Update Student API (JDBC PreparedStatement UPDATE)
    static class UpdateStudentHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            setCorsHeaders(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }
            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod()) && !"PUT".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendResponse(exchange, 405, "application/json", "{\"error\":\"Method not allowed\"}");
                return;
            }

            String body = readRequestBody(exchange);
            try {
                ParsedStudentPayload payload = parseStudentPayload(body);
                if (dbConnected) {
                    boolean updated = DatabaseManager.updateStudent(payload.roll, payload.name, payload.marks);
                    if (!updated) {
                        sendResponse(exchange, 404, "application/json", "{\"error\":\"Student roll number not found.\"}");
                        return;
                    }
                    syncDbToFiles();
                    System.out.println("[WebBridge][JDBC] UPDATE student Roll=" + payload.roll + " (" + payload.name + ")");
                }
                sendResponse(exchange, 200, "application/json", "{\"status\":\"success\",\"operation\":\"UPDATE\"}");
            } catch (Exception e) {
                sendResponse(exchange, 400, "application/json", "{\"error\":\"" + escapeJson(e.getMessage()) + "\"}");
            }
        }
    }

    // Delete Student API (JDBC PreparedStatement DELETE)
    static class DeleteStudentHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            setCorsHeaders(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }
            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod()) && !"DELETE".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendResponse(exchange, 405, "application/json", "{\"error\":\"Method not allowed\"}");
                return;
            }

            try {
                int roll = Integer.parseInt(readRequestBody(exchange).trim());
                if (dbConnected) {
                    boolean deleted = DatabaseManager.deleteStudent(roll);
                    if (!deleted) {
                        sendResponse(exchange, 404, "application/json", "{\"error\":\"Student roll number not found.\"}");
                        return;
                    }
                    syncDbToFiles();
                    System.out.println("[WebBridge][JDBC] DELETE student Roll=" + roll);
                }
                sendResponse(exchange, 200, "application/json", "{\"status\":\"success\",\"operation\":\"DELETE\"}");
            } catch (Exception e) {
                sendResponse(exchange, 400, "application/json", "{\"error\":\"" + escapeJson(e.getMessage()) + "\"}");
            }
        }
    }

    // Add Subject API (JDBC PreparedStatement INSERT)
    static class AddSubjectHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            setCorsHeaders(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }
            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendResponse(exchange, 405, "application/json", "{\"error\":\"Method not allowed\"}");
                return;
            }

            String subjectName = readRequestBody(exchange).trim();
            if (subjectName.isEmpty()) {
                sendResponse(exchange, 400, "application/json", "{\"error\":\"Subject name cannot be empty\"}");
                return;
            }

            try {
                if (dbConnected) {
                    DatabaseManager.addSubject(subjectName);
                    syncDbToFiles();
                    System.out.println("[WebBridge][JDBC] CREATE subject: " + subjectName);
                }
                sendResponse(exchange, 200, "application/json", "{\"status\":\"success\"}");
            } catch (SQLException e) {
                sendResponse(exchange, 500, "application/json", "{\"error\":\"" + escapeJson(e.getMessage()) + "\"}");
            }
        }
    }

    // Full Sync API (Syncs full dataset to JDBC database + students.txt + students_backup.txt)
    static class SaveHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            setCorsHeaders(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendResponse(exchange, 405, "application/json", "{\"error\":\"Method not allowed\"}");
                return;
            }

            String content = readRequestBody(exchange).trim();
            if (content.isEmpty()) {
                sendResponse(exchange, 400, "application/json", "{\"error\":\"Empty payload\"}");
                return;
            }

            // Write to students.txt and backup
            writeTextAndBackup(content);

            // Sync into JDBC database
            if (dbConnected) {
                try {
                    ArrayList<String> fileSubjects = new ArrayList<>();
                    ArrayList<StudentPerformanceAnalytics.Student> fileStudents = readFromFile(fileSubjects);
                    DatabaseManager.replaceAllData(fileSubjects, fileStudents);
                    System.out.println("[WebBridge][JDBC] Full dataset synced to students.db, " + DATA_FILE + " & " + BACKUP_FILE);
                } catch (SQLException e) {
                    System.out.println("[WebBridge][JDBC Error] Could not sync full dataset: " + e.getMessage());
                }
            }

            sendResponse(exchange, 200, "application/json", "{\"status\":\"success\",\"message\":\"Synced with JDBC database & files\"}");
        }
    }

    // Static Asset Server
    static class StaticFileHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            setCorsHeaders(exchange);
            String path = exchange.getRequestURI().getPath();
            if (path == null || path.equals("/") || path.isEmpty()) {
                path = "/index.html";
            }

            File file = new File("." + path);
            if (!file.exists() || file.isDirectory()) {
                sendResponse(exchange, 404, "text/plain", "404 Not Found");
                return;
            }

            String mime = getMimeType(file.getName());
            byte[] bytes = Files.readAllBytes(file.toPath());
            exchange.getResponseHeaders().set("Content-Type", mime);
            exchange.sendResponseHeaders(200, bytes.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(bytes);
            }
        }

        private String getMimeType(String name) {
            String lower = name.toLowerCase();
            if (lower.endsWith(".html")) return "text/html; charset=UTF-8";
            if (lower.endsWith(".css")) return "text/css; charset=UTF-8";
            if (lower.endsWith(".js")) return "application/javascript; charset=UTF-8";
            if (lower.endsWith(".png")) return "image/png";
            if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
            if (lower.endsWith(".svg")) return "image/svg+xml";
            if (lower.endsWith(".json")) return "application/json; charset=UTF-8";
            if (lower.endsWith(".txt")) return "text/plain; charset=UTF-8";
            return "application/octet-stream";
        }
    }

    // =========================================================================
    // Helper Methods
    // =========================================================================

    static class ParsedStudentPayload {
        int roll;
        String name;
        HashMap<String, Integer> marks = new HashMap<>();
    }

    private static ParsedStudentPayload parseStudentPayload(String body) {
        String[] lines = body.split("\\r?\\n");
        if (lines.length < 2) {
            throw new IllegalArgumentException("Invalid student payload");
        }
        ParsedStudentPayload p = new ParsedStudentPayload();
        p.roll = Integer.parseInt(lines[0].trim());
        p.name = lines[1].trim();
        if (p.name.isEmpty()) throw new IllegalArgumentException("Name cannot be empty");

        for (int i = 2; i < lines.length; i++) {
            String line = lines[i].trim();
            if (line.isEmpty()) continue;
            int sep = line.indexOf('=');
            if (sep > 0) {
                String sub = line.substring(0, sep).trim();
                int mark = Integer.parseInt(line.substring(sep + 1).trim());
                if (mark < 0 || mark > 100) {
                    throw new IllegalArgumentException("Marks for " + sub + " must be between 0 and 100.");
                }
                p.marks.put(sub, mark);
            }
        }
        return p;
    }

    private static void syncDbToFiles() throws SQLException, IOException {
        ArrayList<String> subjects = DatabaseManager.loadSubjects();
        ArrayList<StudentPerformanceAnalytics.Student> students = DatabaseManager.loadAllStudents();

        StringBuilder sb = new StringBuilder();
        sb.append("SUBJECTS");
        for (String sub : subjects) {
            sb.append("|").append(sub.replace("|", "/"));
        }
        sb.append("\n");

        for (StudentPerformanceAnalytics.Student s : students) {
            sb.append("STUDENT|").append(s.getRollNumber()).append("|").append(s.getName().replace("|", "/"));
            for (String sub : subjects) {
                sb.append("|").append(s.getMarksOrDefault(sub, 0));
            }
            sb.append("\n");
        }
        writeTextAndBackup(sb.toString());
    }

    private static void writeTextAndBackup(String content) throws IOException {
        try (PrintWriter writer = new PrintWriter(new FileWriter(DATA_FILE, StandardCharsets.UTF_8))) {
            writer.print(content);
            if (!content.endsWith("\n")) writer.println();
        }
        try (FileInputStream src = new FileInputStream(DATA_FILE);
             FileOutputStream dst = new FileOutputStream(BACKUP_FILE)) {
            byte[] buffer = new byte[1024];
            int len;
            while ((len = src.read(buffer)) > 0) {
                dst.write(buffer, 0, len);
            }
        }
    }

    private static ArrayList<StudentPerformanceAnalytics.Student> readFromFile(ArrayList<String> subjects) throws IOException {
        ArrayList<StudentPerformanceAnalytics.Student> students = new ArrayList<>();
        File file = new File(DATA_FILE);
        if (!file.exists()) return students;

        try (BufferedReader reader = new BufferedReader(new FileReader(file, StandardCharsets.UTF_8))) {
            String line = reader.readLine();
            if (line != null && line.startsWith("SUBJECTS")) {
                String[] parts = line.split("\\|", -1);
                for (int i = 1; i < parts.length; i++) {
                    if (!parts[i].trim().isEmpty()) subjects.add(parts[i]);
                }
            }
            while ((line = reader.readLine()) != null) {
                String[] parts = line.split("\\|", -1);
                if (parts.length != subjects.size() + 3 || !parts[0].equals("STUDENT")) continue;
                try {
                    int roll = Integer.parseInt(parts[1]);
                    String name = parts[2];
                    HashMap<String, Integer> marks = new HashMap<>();
                    for (int i = 0; i < subjects.size(); i++) {
                        marks.put(subjects.get(i), Integer.parseInt(parts[i + 3]));
                    }
                    students.add(new StudentPerformanceAnalytics.Student(roll, name, marks));
                } catch (NumberFormatException ignored) {}
            }
        }
        return students;
    }

    private static String buildDataJson(List<String> subjects, List<StudentPerformanceAnalytics.Student> students) {
        StringBuilder json = new StringBuilder();
        json.append("{\"subjects\":[");
        for (int i = 0; i < subjects.size(); i++) {
            if (i > 0) json.append(",");
            json.append("\"").append(escapeJson(subjects.get(i))).append("\"");
        }
        json.append("],\"students\":[");

        for (int sIdx = 0; sIdx < students.size(); sIdx++) {
            StudentPerformanceAnalytics.Student s = students.get(sIdx);
            if (sIdx > 0) json.append(",");
            json.append("{\"roll\":").append(s.getRollNumber())
                .append(",\"name\":\"").append(escapeJson(s.getName())).append("\"")
                .append(",\"marks\":{");

            for (int i = 0; i < subjects.size(); i++) {
                if (i > 0) json.append(",");
                String sub = subjects.get(i);
                json.append("\"").append(escapeJson(sub)).append("\":").append(s.getMarksOrDefault(sub, 0));
            }
            json.append("}}");
        }
        json.append("]}");
        return json.toString();
    }

    private static String readRequestBody(HttpExchange exchange) throws IOException {
        try (InputStreamReader isr = new InputStreamReader(exchange.getRequestBody(), StandardCharsets.UTF_8);
             BufferedReader br = new BufferedReader(isr)) {
            StringBuilder body = new StringBuilder();
            String line;
            while ((line = br.readLine()) != null) {
                body.append(line).append("\n");
            }
            return body.toString();
        }
    }

    private static void sendResponse(HttpExchange exchange, int statusCode, String contentType, String response) throws IOException {
        byte[] bytes = response.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", contentType);
        exchange.sendResponseHeaders(statusCode, bytes.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }

    private static String escapeJson(String s) {
        if (s == null) return "";
        return s.replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\b", "\\b")
                .replace("\f", "\\f")
                .replace("\n", "\\n")
                .replace("\r", "\\r")
                .replace("\t", "\\t");
    }
}
