import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpServer;

import java.io.*;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.*;

/**
 * WebBridge - Lightweight HTTP Server for Student Performance Analytics Tool
 * 
 * Provides a bridge between the browser UI and the Java project:
 * 1. Serves static web assets (HTML, CSS, JS, Images) on http://localhost:8080
 * 2. Exposes REST API endpoints (/api/data, /api/save, /api/status)
 * 3. Directly synchronizes with 'students.txt' and 'students_backup.txt'
 * 
 * Requires NO external frameworks or libraries - 100% Standard JDK.
 */
public class WebBridge {
    private static final int PORT = 8080;
    private static final String DATA_FILE = "students.txt";
    private static final String BACKUP_FILE = "students_backup.txt";

    public static void main(String[] args) throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress(PORT), 0);
        
        // API Endpoints
        server.createContext("/api/status", new StatusHandler());
        server.createContext("/api/data", new DataHandler());
        server.createContext("/api/save", new SaveHandler());
        
        // Static Web Files Handler
        server.createContext("/", new StaticFileHandler());
        
        server.setExecutor(null); // Default single-thread executor
        System.out.println("======================================================");
        System.out.println("  STUDENT PERFORMANCE ANALYTICS - WEB BRIDGE SERVER   ");
        System.out.println("======================================================");
        System.out.println("Server started successfully!");
        System.out.println("Open your browser at: http://localhost:" + PORT);
        System.out.println("Connected Data File : " + new File(DATA_FILE).getAbsolutePath());
        System.out.println("Press Ctrl+C to stop the server.");
        System.out.println("======================================================");
        server.start();
    }

    // CORS helper
    private static void setCorsHeaders(HttpExchange exchange) {
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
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
            String json = "{\"status\":\"online\",\"server\":\"Java Built-in HttpServer\",\"port\":" + PORT + "}";
            sendResponse(exchange, 200, "application/json", json);
        }
    }

    // Data API (Reads students.txt and converts to JSON)
    static class DataHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            setCorsHeaders(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            File file = new File(DATA_FILE);
            if (!file.exists()) {
                sendResponse(exchange, 200, "application/json", "{\"subjects\":[],\"students\":[]}");
                return;
            }

            List<String> subjects = new ArrayList<>();
            StringBuilder studentsJson = new StringBuilder();
            studentsJson.append("[");
            boolean firstStudent = true;

            try (BufferedReader reader = new BufferedReader(new FileReader(file, StandardCharsets.UTF_8))) {
                String line = reader.readLine();
                if (line != null && line.startsWith("SUBJECTS")) {
                    String[] parts = line.split("\\|", -1);
                    for (int i = 1; i < parts.length; i++) {
                        subjects.add(parts[i]);
                    }
                }

                while ((line = reader.readLine()) != null) {
                    String[] parts = line.split("\\|", -1);
                    if (parts.length != subjects.size() + 3 || !parts[0].equals("STUDENT")) continue;

                    try {
                        int roll = Integer.parseInt(parts[1]);
                        String name = parts[2];

                        if (!firstStudent) studentsJson.append(",");
                        firstStudent = false;

                        studentsJson.append("{\"roll\":").append(roll)
                                .append(",\"name\":\"").append(escapeJson(name)).append("\"")
                                .append(",\"marks\":{");

                        for (int i = 0; i < subjects.size(); i++) {
                            if (i > 0) studentsJson.append(",");
                            int mark = Integer.parseInt(parts[i + 3]);
                            studentsJson.append("\"").append(escapeJson(subjects.get(i))).append("\":").append(mark);
                        }
                        studentsJson.append("}}");
                    } catch (NumberFormatException ignored) {}
                }
            }
            studentsJson.append("]");

            StringBuilder json = new StringBuilder();
            json.append("{\"subjects\":[");
            for (int i = 0; i < subjects.size(); i++) {
                if (i > 0) json.append(",");
                json.append("\"").append(escapeJson(subjects.get(i))).append("\"");
            }
            json.append("],\"students\":").append(studentsJson.toString()).append("}");

            sendResponse(exchange, 200, "application/json", json.toString());
        }
    }

    // Save API (Receives raw text or JSON and writes to students.txt + students_backup.txt)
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

            InputStreamReader isr = new InputStreamReader(exchange.getRequestBody(), StandardCharsets.UTF_8);
            BufferedReader br = new BufferedReader(isr);
            StringBuilder body = new StringBuilder();
            String line;
            while ((line = br.readLine()) != null) {
                body.append(line).append("\n");
            }

            String content = body.toString().trim();
            if (content.isEmpty()) {
                sendResponse(exchange, 400, "application/json", "{\"error\":\"Empty payload\"}");
                return;
            }

            // Write to students.txt
            try (PrintWriter writer = new PrintWriter(new FileWriter(DATA_FILE, StandardCharsets.UTF_8))) {
                writer.print(content);
            }

            // Create backup copy to students_backup.txt
            try (FileInputStream src = new FileInputStream(DATA_FILE);
                 FileOutputStream dst = new FileOutputStream(BACKUP_FILE)) {
                byte[] buffer = new byte[1024];
                int len;
                while ((len = src.read(buffer)) > 0) {
                    dst.write(buffer, 0, len);
                }
            }

            System.out.println("[WebBridge] Synced web updates into " + DATA_FILE + " and " + BACKUP_FILE);
            sendResponse(exchange, 200, "application/json", "{\"status\":\"success\",\"message\":\"Data synced with students.txt\"}");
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
