# Student Performance Analytics Tool

A modular, console-based Java application built to manage student academic records, calculate grading and rankings, compute subject and class statistics, and provide file persistence with automated backups.

Developed as a Semester 3 Core Java and Object-Oriented Programming (OOP) project.

---

## Key Features

- **Subject Configuration**: Configure custom subject lists dynamically for an academic batch.
- **Student Record Management**: Add students with roll number deduplication, name validation, and subject marks entry.
- **Custom Exception Handling**: Validates mark inputs using a custom `InvalidMarksException` ensuring scores stay strictly within 0–100.
- **Detailed Academic Reporting**: Evaluates total scores, percentage, letter grades (`A+`, `A`, `B`, `C`, `D`, `F`), and identifies each student's strongest and weakest subjects.
- **Academic Ranking**: Sorts and ranks all students by overall percentage in descending order with alphabetical tie-breaking.
- **Subject-Wise Analytics**: Calculates class averages, highest score (with top student), and lowest score for every registered subject.
- **Class Performance Summary**: Leverages the Java Streams API to aggregate class average percentage, passing and failing counts, class topper, and grade distribution.
- **Data Persistence & Byte Backup**: Automatically saves and loads records via character streams (`students.txt`) and generates byte-stream backup copies (`students_backup.txt`).
- **Concurrent Notification**: Dispatches background worker threads to notify the console when records are committed without interrupting data entry.

---

## Technical Highlights & OOP Principles

| OOP / Java Concept | Implementation Details |
| :--- | :--- |
| **Encapsulation** | `Student` class encapsulates private attributes (`rollNumber`, `name`, `marks`) exposed through getter and calculation methods. |
| **Abstraction & Interfaces** | `Reportable` interface specifies contract for report generation implemented by `Student`. |
| **Custom Exceptions** | `InvalidMarksException` handles user input validation errors for marks outside the valid range. |
| **Collections Framework** | `ArrayList` maintains subject and student sequences; `HashMap` maps subject names to marks; `TreeMap` sorts grade distributions. |
| **Generics** | Generic utility method `<T> void displayList(List<T> list)` handles printing of arbitrary element collections. |
| **Java Streams & Lambdas** | Stream pipelines (`filter`, `mapToDouble`, `Collectors.groupingBy`, `Collectors.counting`) generate summary analytics. |
| **Concurrency / Multithreading** | Spawns separate `Thread` execution for non-blocking console notifications upon student creation. |
| **File I/O (Persistence & Backup)** | Character streams (`PrintWriter`, `BufferedReader`) for formatted text data; Byte streams (`FileInputStream`, `FileOutputStream`) for backup cloning. |

---

## Project Structure

```text
java_project_sem3/
├── StudentPerformanceAnalytics.java            # Main console application source code (Untouched)
├── WebBridge.java                              # Lightweight Java HTTP bridge server (JDK com.sun.net.httpserver)
├── index.html                                  # Interactive modern Web Dashboard (HTML5)
├── style.css                                   # Academic design system & dark/light theme (CSS3)
├── app.js                                      # Client-side analytics & Java file sync engine (ES6)
├── run_web.bat                                 # Windows 1-click Web Dashboard launcher
├── run_web.sh                                  # Linux / macOS 1-click Web Dashboard launcher
├── run.bat                                     # Windows 1-click console Java runner
├── run.sh                                      # Linux / macOS console Java runner
├── students.txt                                # Shared persistent data file (single source of truth)
├── students_backup.txt                         # Byte-stream backup file
├── README.md                                   # Comprehensive project documentation
├── Student_Performance_Analytics_Report.docx   # Word university project report (with terminal photos)
├── Student_Performance_Analytics_Report.html   # Web printable report viewer
├── Student_Performance_Analytics_Presentation.pptx # 15-slide viva presentation
├── presentation.html                           # Interactive browser slide viewer
└── images/                                     # Terminal output screenshots and architecture diagrams
```

---

## 🌐 Interactive Web Dashboard

In addition to the console interface, the project includes an interactive, responsive **Web Dashboard** designed specifically for 3rd semester CSE (AI & ML) evaluation.

### Features of the Web Interface:
- 📊 **Real-Time Analytics Dashboard**: Visual stat cards for Enrollment, Class Average %, Topper info, and Pass Rate.
- 📈 **Dynamic SVG Charts**: Custom-drawn Grade Distribution frequency bars and Subject Mean comparison charts without external libraries.
- 👥 **Student Directory**: Instant search by roll number or name, filter by letter grade (`A+` to `F`), and individual printable report cards.
- ➕ **Defensive Student Registration**: Input sanity validation checking 0–100 limits and duplicate roll numbers with live calculated grade previews.
- 🏆 **Merit Rankings Leaderboard**: Top 3 Podium (Gold, Silver, Bronze) and complete merit list ordered by percentage descending with alphabetical tie-breaking.
- 📈 **Subject Analytics Cards**: Shows class average, highest score with topper name, and lowest score with lowest scorer for each subject.
- ⚙️ **Dynamic Subject Setup**: Configure semester subjects at runtime.
- 💾 **Two-Way Data Sync**: Live viewer and 1-click import/export of `students.txt` and `students_backup.txt`.
- 🌓 **Dark & Light Mode**: Smooth theme toggling with academic color palette.

---

### How to Launch the Web Dashboard

#### Method 1: Connected Live Mode (with Java WebBridge Server)
Runs a zero-dependency Java HTTP Server that connects the browser directly with `students.txt` on disk:
- **Windows**: Double-click `run_web.bat` (or run `run_web.bat` in terminal).
- **Linux / macOS**: Run `./run_web.sh` in terminal.
- Or manually:
  ```bash
  javac WebBridge.java
  java WebBridge
  ```
  Then open **`http://localhost:8080`** in any web browser.

#### Method 2: Standalone Web Mode (Direct Offline Double-Click)
Simply double-click **`index.html`** in your file manager to open it in Chrome, Edge, or Firefox. It runs 100% offline using `localStorage` with full support for importing and exporting `students.txt`!

---

### 💡 How the Web UI Connects with the Java Code (Viva Explanation)

> **Core Principle:** `StudentPerformanceAnalytics.java` is kept **100% untouched and unmodified**.

1. **Shared Data Contract (`students.txt`)**:
   - Both the Java console application and the Web Dashboard share `students.txt` as the **Single Source of Truth**.
   - `StudentPerformanceAnalytics.java` saves and loads records using a pipe-delimited format:
     - `SUBJECTS|<Sub1>|<Sub2>|...`
     - `STUDENT|<Roll>|<Name>|<Mark1>|<Mark2>|...`
   - The Web UI (`app.js`) implements this identical serialization and parsing logic.
2. **Lightweight Standard-Library Java Bridge (`WebBridge.java`)**:
   - Built entirely using Java's built-in `com.sun.net.httpserver.HttpServer` (part of the standard JDK since Java 6).
   - Requires **zero external frameworks** (no Spring Boot, no Node.js, no Maven/Gradle dependencies).
   - Exposes RESTful endpoints:
     - `GET /api/status`: Heartbeat checking Java server connectivity.
     - `GET /api/data`: Reads `students.txt` from disk and serves JSON to the web frontend.
     - `POST /api/save`: Receives browser updates and writes directly to `students.txt` and clones `students_backup.txt`.
3. **Seamless Interoperability**:
   - When records are added in the terminal app, refreshing the web page immediately updates all charts, rankings, and stats.
   - When records are added via the Web UI, running the console Java app immediately loads the new student records via `loadData()`.

---

---

## Getting Started

### Prerequisites

- Java Development Kit (JDK) 8 or higher
- Git installed on your system

Verify your Java installation:
```bash
javac -version
java -version
```

---

### Compilation & Execution

#### Option 1: Using the helper scripts

- **Windows**:
  Double-click `run.bat` or run in Command Prompt / PowerShell:
  ```cmd
  run.bat
  ```

- **Linux / macOS**:
  ```bash
  chmod +x run.sh
  ./run.sh
  ```

#### Option 2: Using the command line directly

1. Compile the source file:
   ```bash
   javac StudentPerformanceAnalytics.java
   ```

2. Run the application:
   ```bash
   java StudentPerformanceAnalytics
   ```

---

## Application Menu

When started, the tool presents an interactive console menu:

```text
======= STUDENT PERFORMANCE ANALYTICS TOOL =======
1. Set up subjects
2. Add student and marks
3. View all students
4. Search student report
5. Rank students
6. Subject-wise statistics
7. Class performance summary
8. Save data and create backup
9. Save and exit
==================================================
```

### Grading Scale Reference

| Percentage Range | Grade | Description |
| :--- | :--- | :--- |
| **90.00% – 100%** | `A+` | Outstanding |
| **80.00% – 89.99%** | `A`  | Excellent |
| **70.00% – 79.99%** | `B`  | Very Good |
| **60.00% – 69.99%** | `C`  | Good |
| **50.00% – 59.99%** | `D`  | Pass |
| **Below 50.00%**    | `F`  | Fail |

---

## Project Documentation & Deliverables

- 📄 **Word Project Report (.docx):** [`Student_Performance_Analytics_Report.docx`](./Student_Performance_Analytics_Report.docx) — Complete 10-chapter formal university project report formatted in accordance with Chitkara University CSE (AI/ML) guidelines, with embedded high-resolution terminal output photos and figures.
- 🌐 **Interactive HTML Report Viewer:** [`Student_Performance_Analytics_Report.html`](./Student_Performance_Analytics_Report.html) — Printable web report with clean typography, responsive tables, code snippets, and 1-click "Print to PDF" support.
- 📊 **PowerPoint Presentation:** [`Student_Performance_Analytics_Presentation.pptx`](./Student_Performance_Analytics_Presentation.pptx) — 15-slide viva presentation with professional academic visual layout, clean bullet points, and faculty guide details.
- 🖼️ **Terminal Output Figures:** Located in [`images/`](./images/) covering Startup Menu, Subject Setup, Input Validation, Grade Card, View/Search, Ranking, Analytics, and File Persistence.

---

## File Storage Format

Data is preserved in `students.txt` using a delimited format:
- **Header Line**: `SUBJECTS|<Subject1>|<Subject2>|...`
- **Student Record**: `STUDENT|<RollNumber>|<StudentName>|<Mark1>|<Mark2>|...`

An exact copy is maintained in `students_backup.txt` when option 8 is selected or when the backup routine is triggered.

---

## Project Team & Credits

- **Course:** B.Tech CSE (AI & ML), 3rd Semester
- **Subject:** Java Programming
- **Institution:** Chitkara University, Punjab
- **Faculty Guide:** Rohit Sharma

**Team Members:**
1. **Vishal** (Roll No: 2510992990) – Student Data Management
2. **Jaskaran Singh** (Roll No: 2510993488) – Student Registration & Record Management
3. **Ansh Arora** (Roll No: 2510992560) – Performance Analysis & Ranking
4. **Tanmay Arora** (Roll No: 2510993577) – Main Program, File I/O & System Integration
   - GitHub: [@Tanmay-Arora19](https://github.com/Tanmay-Arora19)
