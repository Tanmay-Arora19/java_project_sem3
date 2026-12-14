const PptxGenJS = require(process.env.APPDATA + '/npm/node_modules/pptxgenjs');

const pptx = new PptxGenJS();
pptx.layout = 'LAYOUT_16x9'; // 10 x 5.625 inches
pptx.author = 'Vishal, Jaskaran Singh, Ansh Arora, Tanmay Arora';
pptx.company = 'Chitkara University';
pptx.title = 'Student Performance Analytics Tool';

// Clean Academic Palette (Navy, Royal Blue, White, Sky Accent)
const NAVY = '0B2545';
const ROYAL = '134074';
const ACCENT = '0284C7';
const SKY = '38BDF8';
const LIGHT_BG = 'F8FAFC';
const CARD_BG = 'FFFFFF';
const DARK_TEXT = '0F172A';
const BODY_TEXT = '334155';
const MUTED_TEXT = '64748B';
const BORDER = 'CBD5E1';
const GREEN = '15803D';
const GREEN_BG = 'DCFCE7';
const RED = 'B91C1C';
const RED_BG = 'FEE2E2';
const AMBER = 'B45309';
const AMBER_BG = 'FEF3C7';
const WHITE = 'FFFFFF';

function addHeader(slide, title, subtitle, slideNum, totalSlides = 12) {
    slide.background = { color: LIGHT_BG };

    // Top Header Bar
    slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 10, h: 0.85, fill: { color: NAVY } });
    slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0.85, w: 10, h: 0.04, fill: { color: SKY } });

    slide.addText(title, {
        x: 0.55, y: 0.1, w: 8.0, h: 0.4,
        fontSize: 20, fontFace: 'Segoe UI', bold: true, color: WHITE
    });
    if (subtitle) {
        slide.addText(subtitle, {
            x: 0.55, y: 0.48, w: 8.0, h: 0.28,
            fontSize: 11, fontFace: 'Segoe UI', color: 'BAE6FD'
        });
    }

    // Slide Number Badge
    slide.addShape(pptx.ShapeType.roundRect, {
        x: 8.8, y: 0.2, w: 0.72, h: 0.44,
        fill: { color: ROYAL }, line: { color: SKY, width: 1 }, rectRadius: 0.08
    });
    slide.addText(`${slideNum}/${totalSlides}`, {
        x: 8.8, y: 0.2, w: 0.72, h: 0.44,
        fontSize: 11.5, fontFace: 'Segoe UI', bold: true, color: WHITE, align: 'center', valign: 'middle'
    });

    // Bottom Footer
    slide.addShape(pptx.ShapeType.rect, {
        x: 0, y: 5.33, w: 10, h: 0.295,
        fill: { color: 'F1F5F9' }, line: { color: BORDER, width: 0.5 }
    });
    slide.addText('B.Tech CSE (AI & ML) • 3rd Semester • Chitkara University', {
        x: 0.55, y: 5.36, w: 5.5, h: 0.24,
        fontSize: 9, fontFace: 'Segoe UI', color: MUTED_TEXT
    });
    slide.addText('Student Performance Analytics Tool (Java + JDBC + Web UI)', {
        x: 5.2, y: 5.36, w: 4.3, h: 0.24,
        fontSize: 9, fontFace: 'Segoe UI', color: ROYAL, align: 'right', bold: true
    });
}

function addCard(slide, x, y, w, h, title, items, accentColor = ACCENT) {
    slide.addShape(pptx.ShapeType.roundRect, {
        x, y, w, h, fill: { color: CARD_BG }, line: { color: BORDER, width: 1 }, rectRadius: 0.08
    });
    // Left or Top accent bar
    slide.addShape(pptx.ShapeType.rect, { x, y, w, h: 0.07, fill: { color: accentColor } });

    slide.addText(title, {
        x: x + 0.2, y: y + 0.16, w: w - 0.4, h: 0.34,
        fontSize: 13.5, fontFace: 'Segoe UI', bold: true, color: NAVY
    });

    const formatted = items.map(item => ({
        text: item,
        options: { bullet: true, fontSize: 11.5, fontFace: 'Segoe UI', color: BODY_TEXT, paraSpaceAfter: 6 }
    }));

    slide.addText(formatted, {
        x: x + 0.2, y: y + 0.54, w: w - 0.4, h: h - 0.65, valign: 'top'
    });
}

// =============================================================
// SLIDE 1: TITLE SLIDE
// =============================================================
{
    const slide = pptx.addSlide();
    slide.background = { color: NAVY };

    slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 0.24, h: 5.625, fill: { color: ACCENT } });
    slide.addShape(pptx.ShapeType.rect, { x: 0.24, y: 0, w: 0.08, h: 5.625, fill: { color: SKY } });

    slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.8, y: 0.45, w: 5.5, h: 0.38,
        fill: { color: ROYAL }, line: { color: SKY, width: 1 }, rectRadius: 0.08
    });
    slide.addText('B.TECH CSE (AI & ML) • 3RD SEMESTER PROJECT', {
        x: 0.8, y: 0.45, w: 5.5, h: 0.38,
        fontSize: 10.5, fontFace: 'Segoe UI', bold: true, color: 'BAE6FD', align: 'center', valign: 'middle'
    });

    slide.addText('STUDENT PERFORMANCE\nANALYTICS TOOL', {
        x: 0.8, y: 1.0, w: 8.6, h: 1.3,
        fontSize: 33, fontFace: 'Segoe UI', bold: true, color: WHITE, lineSpacing: 38
    });

    slide.addText('Core Java + JDBC Relational Database + Interactive Web Dashboard', {
        x: 0.8, y: 2.38, w: 8.6, h: 0.35,
        fontSize: 13.5, fontFace: 'Segoe UI', color: SKY, bold: true
    });

    slide.addShape(pptx.ShapeType.rect, { x: 0.8, y: 2.82, w: 8.5, h: 0.025, fill: { color: SKY } });

    // Left Card: Course & Faculty Guide
    slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.8, y: 3.05, w: 4.1, h: 2.15,
        fill: { color: '0F172A' }, line: { color: '334155', width: 1 }, rectRadius: 0.1
    });
    slide.addText('ACADEMIC DETAILS', {
        x: 1.02, y: 3.2, w: 3.6, h: 0.28,
        fontSize: 12, fontFace: 'Segoe UI', bold: true, color: SKY
    });
    slide.addText([
        'Subject: Programming in Java (25CSE0202)',
        'Course: B.Tech CSE (AI & ML), Sem 3',
        'College: Chitkara University, Punjab',
        'Faculty Guide: Rohit Sharma'
    ].join('\n'), {
        x: 1.02, y: 3.55, w: 3.65, h: 1.5,
        fontSize: 11.5, fontFace: 'Segoe UI', color: WHITE, lineSpacing: 22
    });

    // Right Card: Team Members
    slide.addShape(pptx.ShapeType.roundRect, {
        x: 5.2, y: 3.05, w: 4.1, h: 2.15,
        fill: { color: '0F172A' }, line: { color: '334155', width: 1 }, rectRadius: 0.1
    });
    slide.addText('TEAM MEMBERS', {
        x: 5.42, y: 3.2, w: 3.6, h: 0.28,
        fontSize: 12, fontFace: 'Segoe UI', bold: true, color: SKY
    });
    slide.addText([
        '1. Vishal                 (2510992990)',
        '2. Jaskaran Singh   (2510993488)',
        '3. Ansh Arora         (2510992560)',
        '4. Tanmay Arora     (2510993577)'
    ].join('\n'), {
        x: 5.42, y: 3.55, w: 3.65, h: 1.5,
        fontSize: 11.5, fontFace: 'Segoe UI', color: WHITE, lineSpacing: 22
    });
}

// =============================================================
// SLIDE 2: PROBLEM STATEMENT
// =============================================================
{
    const slide = pptx.addSlide();
    addHeader(slide, 'Problem Statement', 'Challenges in Manual Academic Record Keeping', 2);

    const problems = [
        { title: 'Slow Calculations', desc: 'Manual percentage and total calculation wastes time.' },
        { title: 'Human Mistakes', desc: 'Manual grading and ranking often cause calculation errors.' },
        { title: 'Invalid Marks Entry', desc: 'No automatic check for marks below 0 or above 100.' },
        { title: 'Hard Comparisons', desc: 'Difficult to find subject toppers and weak subjects manually.' },
        { title: 'Risk of Data Loss', desc: 'Paper registers and loose files can be lost or damaged.' }
    ];

    problems.forEach((p, idx) => {
        const y = 1.08 + idx * 0.68;
        slide.addShape(pptx.ShapeType.roundRect, {
            x: 0.65, y, w: 8.7, h: 0.56,
            fill: { color: CARD_BG }, line: { color: BORDER, width: 1 }, rectRadius: 0.07
        });
        slide.addShape(pptx.ShapeType.roundRect, {
            x: 0.8, y: y + 0.1, w: 0.36, h: 0.36,
            fill: { color: RED_BG }, line: { color: RED, width: 1 }, rectRadius: 0.06
        });
        slide.addText(`${idx + 1}`, {
            x: 0.8, y: y + 0.1, w: 0.36, h: 0.36,
            fontSize: 12, fontFace: 'Segoe UI', bold: true, color: RED, align: 'center', valign: 'middle'
        });
        slide.addText(`${p.title}:`, {
            x: 1.32, y: y + 0.12, w: 2.2, h: 0.32,
            fontSize: 12.5, fontFace: 'Segoe UI', bold: true, color: NAVY
        });
        slide.addText(p.desc, {
            x: 3.45, y: y + 0.12, w: 5.7, h: 0.32,
            fontSize: 12, fontFace: 'Segoe UI', color: BODY_TEXT
        });
    });

    // Bottom Solution Box
    slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.65, y: 4.58, w: 8.7, h: 0.58,
        fill: { color: NAVY }, rectRadius: 0.08
    });
    slide.addText('OUR SOLUTION: Automated Java + JDBC System with Terminal App & Live Web Dashboard.', {
        x: 0.85, y: 4.62, w: 8.3, h: 0.5,
        fontSize: 12.5, fontFace: 'Segoe UI', bold: true, color: SKY, align: 'center', valign: 'middle'
    });
}

// =============================================================
// SLIDE 3: OBJECTIVES OF THE PROJECT
// =============================================================
{
    const slide = pptx.addSlide();
    addHeader(slide, 'Project Objectives', 'What Our Application Achieves', 3);

    const objectives = [
        { num: '01', title: 'Dynamic Subject Setup', text: 'Configure custom subjects dynamically at runtime.' },
        { num: '02', title: 'Input Validation', text: 'Prevent duplicate roll numbers & invalid marks (0–100).' },
        { num: '03', title: 'Auto Grading & Percentage', text: 'Calculate totals, percentages, and grades (A+ to F).' },
        { num: '04', title: 'Merit Ranking & Analytics', text: 'Rank students and compute class & subject statistics.' },
        { num: '05', title: 'JDBC Database CRUD', text: 'Store, read, update, and delete records in SQLite DB.' },
        { num: '06', title: 'Interactive Web UI', text: 'Visualize charts, search records, and print grade cards.' }
    ];

    objectives.forEach((obj, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const x = 0.65 + col * 4.55;
        const y = 1.12 + row * 1.32;

        slide.addShape(pptx.ShapeType.roundRect, {
            x, y, w: 4.15, h: 1.12,
            fill: { color: CARD_BG }, line: { color: BORDER, width: 1 }, rectRadius: 0.08
        });
        slide.addShape(pptx.ShapeType.roundRect, {
            x: x + 0.16, y: y + 0.24, w: 0.58, h: 0.58,
            fill: { color: ACCENT }, rectRadius: 0.08
        });
        slide.addText(obj.num, {
            x: x + 0.16, y: y + 0.24, w: 0.58, h: 0.58,
            fontSize: 15, fontFace: 'Segoe UI', bold: true, color: WHITE, align: 'center', valign: 'middle'
        });
        slide.addText(obj.title, {
            x: x + 0.88, y: y + 0.18, w: 3.1, h: 0.3,
            fontSize: 13.5, fontFace: 'Segoe UI', bold: true, color: NAVY
        });
        slide.addText(obj.text, {
            x: x + 0.88, y: y + 0.5, w: 3.1, h: 0.5,
            fontSize: 11.5, fontFace: 'Segoe UI', color: BODY_TEXT
        });
    });
}

// =============================================================
// SLIDE 4: PROJECT ARCHITECTURE & DATA FLOW
// =============================================================
{
    const slide = pptx.addSlide();
    addHeader(slide, 'System Architecture', 'How Frontend, Core Java, JDBC & Files Connect', 4);

    const layers = [
        { x: 0.45, title: 'Web UI (Frontend)', sub: 'index.html, style.css, app.js', desc: 'Charts, Forms, Search & Print Modal', color: ACCENT },
        { x: 2.35, title: 'HTTP WebBridge', sub: 'WebBridge.java (Port 8080)', desc: 'REST Endpoints (/api/data, /api/student/*)', color: ROYAL },
        { x: 4.25, title: 'Core Java Engine', sub: 'StudentPerformanceAnalytics.java', desc: 'OOP, Validation, Comparator, Streams', color: NAVY },
        { x: 6.15, title: 'JDBC DAO Layer', sub: 'DatabaseManager.java', desc: 'Connection, PreparedStatement, ResultSet', color: GREEN },
        { x: 8.05, title: 'Storage Layer', sub: 'students.db + students.txt', desc: 'SQLite Tables & Byte Backup', color: '475569' }
    ];

    layers.forEach((l, i) => {
        slide.addShape(pptx.ShapeType.roundRect, {
            x: l.x, y: 1.25, w: 1.65, h: 2.55,
            fill: { color: CARD_BG }, line: { color: l.color, width: 1.5 }, rectRadius: 0.1
        });
        slide.addShape(pptx.ShapeType.rect, {
            x: l.x, y: 1.25, w: 1.65, h: 0.5, fill: { color: l.color }
        });
        slide.addText(l.title, {
            x: l.x + 0.05, y: 1.27, w: 1.55, h: 0.46,
            fontSize: 11, fontFace: 'Segoe UI', bold: true, color: WHITE, align: 'center', valign: 'middle'
        });
        slide.addText(l.sub, {
            x: l.x + 0.08, y: 1.88, w: 1.49, h: 0.55,
            fontSize: 10, fontFace: 'Consolas', bold: true, color: NAVY, align: 'center', valign: 'middle'
        });
        slide.addShape(pptx.ShapeType.rect, { x: l.x + 0.2, y: 2.5, w: 1.25, h: 0.02, fill: { color: BORDER } });
        slide.addText(l.desc, {
            x: l.x + 0.08, y: 2.65, w: 1.49, h: 1.0,
            fontSize: 10, fontFace: 'Segoe UI', color: BODY_TEXT, align: 'center', valign: 'top'
        });

        if (i < layers.length - 1) {
            slide.addText('➔', {
                x: l.x + 1.65, y: 2.25, w: 0.25, h: 0.4,
                fontSize: 16, fontFace: 'Segoe UI', bold: true, color: ACCENT, align: 'center'
            });
        }
    });

    // Bottom Key Idea Box
    slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.45, y: 4.15, w: 9.25, h: 0.9,
        fill: { color: 'EFF6FF' }, line: { color: ACCENT, width: 1 }, rectRadius: 0.08
    });
    slide.addText('Key Architecture Highlight:', {
        x: 0.65, y: 4.24, w: 8.8, h: 0.28,
        fontSize: 12, fontFace: 'Segoe UI', bold: true, color: NAVY
    });
    slide.addText('Both the Console App and Web UI share the same DatabaseManager (JDBC) and students.txt backup — changes in one appear in the other immediately.', {
        x: 0.65, y: 4.54, w: 8.8, h: 0.42,
        fontSize: 11.5, fontFace: 'Segoe UI', color: BODY_TEXT
    });
}

// =============================================================
// SLIDE 5: CORE FUNCTIONS — OOP, VALIDATION & GRADING
// =============================================================
{
    const slide = pptx.addSlide();
    addHeader(slide, 'Core Functions: OOP & Auto Grading', 'Key Java Concepts & Where They Are Used', 5);

    addCard(slide, 0.55, 1.1, 4.3, 1.9, 'OOP & Encapsulation (Student Class)', [
        'Private variables: rollNumber, name, marks',
        'Getters & setters protect student data',
        'Interface Reportable enforces printReport()'
    ], NAVY);

    addCard(slide, 5.15, 1.1, 4.3, 1.9, 'Validation & Custom Exception', [
        'InvalidMarksException checks marks (0–100)',
        'Prevents duplicate roll numbers on registration',
        'try-catch safely asks for re-entry on bad input'
    ], RED);

    addCard(slide, 0.55, 3.2, 4.3, 1.9, 'Collections Framework', [
        'ArrayList<Student>: stores all student records',
        'HashMap<String, Integer>: stores Subject -> Marks',
        'ArrayList<String>: stores dynamic subject list'
    ], ACCENT);

    addCard(slide, 5.15, 3.2, 4.3, 1.9, 'Percentage & Grading Logic', [
        'Formula: (Total Marks / Max Marks) x 100',
        'Scale: 90+=A+ | 80+=A | 70+=B | 60+=C | 50+=D | <50=F',
        'Finds Highest & Lowest subject for each student'
    ], GREEN);
}

// =============================================================
// SLIDE 6: CORE FUNCTIONS — RANKING, STREAMS & FILE I/O
// =============================================================
{
    const slide = pptx.addSlide();
    addHeader(slide, 'Core Functions: Analytics, Threads & Files', 'Advanced Core Java Features & Where Used', 6);

    addCard(slide, 0.55, 1.1, 4.3, 1.9, 'Merit Ranking (Comparator & Lambda)', [
        'Uses Comparator.comparingDouble(Student::getPercentage)',
        'Sorted descending (highest percentage = Rank 1)',
        'Tie-breaker: .thenComparing(Student::getName)'
    ], AMBER);

    addCard(slide, 5.15, 1.1, 4.3, 1.9, 'Class Analytics (Stream API)', [
        'Class Average: .mapToDouble().average()',
        'Pass Count: .filter(grade != "F").count()',
        'Grade Counts: Collectors.groupingBy() + TreeMap'
    ], ACCENT);

    addCard(slide, 0.55, 3.2, 4.3, 1.9, 'Generics & Multithreading', [
        'Generics: <T> void displayList(List<T>) prints lists',
        'Thread: prints "[Notice] Marks added" in background',
        'Keeps main menu fast without blocking user input'
    ], ROYAL);

    addCard(slide, 5.15, 3.2, 4.3, 1.9, 'Dual-Layer File I/O Backup', [
        'Character Streams: PrintWriter & BufferedReader (students.txt)',
        'Byte Streams: FileInputStream & FileOutputStream',
        'Creates exact copy in students_backup.txt'
    ], GREEN);
}

// =============================================================
// SLIDE 7: JDBC FEATURE — ARCHITECTURE & RELATIONAL SCHEMA
// =============================================================
{
    const slide = pptx.addSlide();
    addHeader(slide, 'JDBC Feature: Connection & Database Schema', 'Course Handout Lectures 34–36 (DatabaseManager.java)', 7);

    // Top Connection Flow Bar
    slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.55, y: 1.05, w: 8.9, h: 1.1,
        fill: { color: NAVY }, rectRadius: 0.08
    });
    slide.addText('JDBC CONNECTION PIPELINE', {
        x: 0.75, y: 1.12, w: 8.5, h: 0.26,
        fontSize: 11, fontFace: 'Segoe UI', bold: true, color: SKY
    });
    slide.addText('Class.forName("org.sqlite.JDBC")   ➔   DriverManager.getConnection("jdbc:sqlite:students.db")   ➔   Connection', {
        x: 0.75, y: 1.48, w: 8.5, h: 0.45,
        fontSize: 12.5, fontFace: 'Consolas', bold: true, color: WHITE, align: 'center', valign: 'middle'
    });

    // 3 Relational Tables Cards
    const tables = [
        {
            x: 0.55, name: 'Table 1: subjects', color: ACCENT,
            cols: ['subject_id  (PK, Auto)', 'subject_name  (TEXT, UNIQUE)'],
            note: 'Stores configured subjects dynamically.'
        },
        {
            x: 3.65, name: 'Table 2: students', color: ROYAL,
            cols: ['roll_number  (PK, INT)', 'name  (TEXT, NOT NULL)'],
            note: 'Stores unique student identity.'
        },
        {
            x: 6.75, name: 'Table 3: student_marks', color: GREEN,
            cols: ['roll_number  (FK -> students)', 'subject_id   (FK -> subjects)', 'marks  (INT 0–100)'],
            note: 'Links students & subjects (ON DELETE CASCADE).'
        }
    ];

    tables.forEach(t => {
        slide.addShape(pptx.ShapeType.roundRect, {
            x: t.x, y: 2.38, w: 2.7, h: 2.65,
            fill: { color: CARD_BG }, line: { color: t.color, width: 1.5 }, rectRadius: 0.08
        });
        slide.addShape(pptx.ShapeType.rect, { x: t.x, y: 2.38, w: 2.7, h: 0.44, fill: { color: t.color } });
        slide.addText(t.name, {
            x: t.x + 0.1, y: 2.4, w: 2.5, h: 0.4,
            fontSize: 12, fontFace: 'Segoe UI', bold: true, color: WHITE, align: 'center', valign: 'middle'
        });

        const colFormatted = t.cols.map(c => ({
            text: c,
            options: { bullet: true, fontSize: 10.5, fontFace: 'Consolas', color: DARK_TEXT, paraSpaceAfter: 6 }
        }));
        slide.addText(colFormatted, { x: t.x + 0.14, y: 2.95, w: 2.42, h: 1.3 });

        slide.addText(t.note, {
            x: t.x + 0.14, y: 4.35, w: 2.42, h: 0.55,
            fontSize: 10, fontFace: 'Segoe UI', italic: true, color: MUTED_TEXT
        });
    });
}

// =============================================================
// SLIDE 8: JDBC FEATURE — CRUD, PREPAREDSTATEMENT & RESULTSET
// =============================================================
{
    const slide = pptx.addSlide();
    addHeader(slide, 'JDBC Feature: CRUD & ResultSet Mapping', 'Course Handout Lectures 37–42 (DatabaseManager.java)', 8);

    const cruds = [
        { x: 0.55, tag: 'C - CREATE', title: 'Insert Records', sql: 'INSERT INTO students VALUES (?, ?)', desc: 'Used in addStudent() via PreparedStatement.executeUpdate().', color: GREEN },
        { x: 2.85, tag: 'R - READ', title: 'Fetch & Map Objects', sql: 'SELECT ... + ResultSet', desc: 'while(rs.next()) + rs.getInt/String maps rows to Student objects.', color: ACCENT },
        { x: 5.15, tag: 'U - UPDATE', title: 'Modify Marks/Name', sql: 'UPDATE students SET name = ?', desc: 'Updates student name & marks by roll_number.', color: AMBER },
        { x: 7.45, tag: 'D - DELETE', title: 'Remove Student', sql: 'DELETE FROM students WHERE roll=?', desc: 'Deletes student & cascades marks automatically.', color: RED }
    ];

    cruds.forEach(c => {
        slide.addShape(pptx.ShapeType.roundRect, {
            x: c.x, y: 1.1, w: 2.05, h: 2.55,
            fill: { color: CARD_BG }, line: { color: BORDER, width: 1 }, rectRadius: 0.08
        });
        slide.addShape(pptx.ShapeType.rect, { x: c.x, y: 1.1, w: 2.05, h: 0.42, fill: { color: c.color } });
        slide.addText(c.tag, {
            x: c.x, y: 1.1, w: 2.05, h: 0.42,
            fontSize: 12, fontFace: 'Segoe UI', bold: true, color: WHITE, align: 'center', valign: 'middle'
        });
        slide.addText(c.title, {
            x: c.x + 0.12, y: 1.62, w: 1.81, h: 0.3,
            fontSize: 12.5, fontFace: 'Segoe UI', bold: true, color: NAVY
        });
        slide.addShape(pptx.ShapeType.roundRect, {
            x: c.x + 0.1, y: 1.98, w: 1.85, h: 0.52,
            fill: { color: 'F1F5F9' }, rectRadius: 0.05
        });
        slide.addText(c.sql, {
            x: c.x + 0.12, y: 2.0, w: 1.81, h: 0.48,
            fontSize: 9.5, fontFace: 'Consolas', color: ROYAL, align: 'center', valign: 'middle'
        });
        slide.addText(c.desc, {
            x: c.x + 0.12, y: 2.6, w: 1.81, h: 0.95,
            fontSize: 10.5, fontFace: 'Segoe UI', color: BODY_TEXT
        });
    });

    // Bottom Key JDBC Safety Concepts Box
    addCard(slide, 0.55, 3.82, 8.9, 1.32, 'Key JDBC Concepts Highlighted in Viva', [
        'Statement vs PreparedStatement: Statement creates tables; PreparedStatement binds (?) parameters safely to prevent SQL injection.',
        'Resource Management: try-with-resources automatically closes Connection, Statement, PreparedStatement, and ResultSet.'
    ], NAVY);
}

// =============================================================
// SLIDE 9: FRONTEND INTERFACE — CORE FEATURES
// =============================================================
{
    const slide = pptx.addSlide();
    addHeader(slide, 'Frontend Web Interface: Core Features', 'Clean HTML5, CSS3 & Vanilla JS Connected via WebBridge.java', 9);

    addCard(slide, 0.55, 1.1, 4.3, 1.9, '1. Visual Dashboard & Charts', [
        'Stat Cards: Enrollment, Class Avg %, Topper & Pass Rate',
        'Dynamic SVG Charts: Grade distribution & Subject averages',
        'Dark / Light Theme Toggle for comfortable viewing'
    ], ACCENT);

    addCard(slide, 5.15, 1.1, 4.3, 1.9, '2. Student Roster & Full CRUD UI', [
        'Instant Search by Name/Roll + Grade Filter (A+ to F)',
        'Add Form: live marks preview & 0–100 validation',
        'Edit Modal (Update) & Delete Button synced to SQLite DB'
    ], GREEN);

    addCard(slide, 0.55, 3.2, 4.3, 1.9, '3. Rankings, Analytics & Grade Card', [
        'Merit Leaderboard with Gold, Silver, Bronze podium cards',
        'Subject Cards: shows Avg, Topper & Lowest scorer',
        'Printable Report Card Modal for any student'
    ], AMBER);

    addCard(slide, 5.15, 3.2, 4.3, 1.9, '4. Java WebBridge & Dual Sync', [
        'WebBridge.java uses JDK HttpServer on Port 8080',
        'Exposes /api/status, /api/data, /api/student/create|update|delete',
        'Standalone Mode fallback via localStorage + file import/export'
    ], NAVY);
}

// =============================================================
// SLIDE 10: TEAM CONTRIBUTIONS
// =============================================================
{
    const slide = pptx.addSlide();
    addHeader(slide, 'Team Contributions', 'Work Distribution Among All 4 Members', 10);

    const team = [
        {
            name: '1. Vishal (2510992990)', role: 'Student Data Model & Grading', color: NAVY,
            tasks: ['Student class & encapsulation', 'Reportable interface', 'Total, Percentage & Grade logic', 'Highest/Lowest subject methods']
        },
        {
            name: '2. Jaskaran Singh (2510993488)', role: 'Registration & Validation', color: ACCENT,
            tasks: ['Dynamic subject setup', 'Student registration & search', 'Duplicate roll number check', 'InvalidMarksException (0–100)']
        },
        {
            name: '3. Ansh Arora (2510992560)', role: 'Ranking & Stream Analytics', color: ROYAL,
            tasks: ['Comparator ranking & tie-break', 'Subject average, max & min', 'Java Stream API class summary', 'Grade distribution (TreeMap)']
        },
        {
            name: '4. Tanmay Arora (2510993577)', role: 'JDBC, Web UI & Integration', color: GREEN,
            tasks: ['Main menu & File I/O backup', 'DatabaseManager (SQLite JDBC)', 'WebBridge HTTP API server', 'HTML / CSS / JS Web Dashboard']
        }
    ];

    team.forEach((m, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const x = 0.55 + col * 4.55;
        const y = 1.1 + row * 2.08;

        addCard(slide, x, y, 4.35, 1.92, `${m.name}  —  ${m.role}`, m.tasks, m.color);
    });
}

// =============================================================
// SLIDE 11: FUTURE SCOPE
// =============================================================
{
    const slide = pptx.addSlide();
    addHeader(slide, 'Future Scope', 'Planned Upgrades & Enhancements', 11);

    const future = [
        { num: '1', title: 'Multi-User Cloud Database', desc: 'Upgrade from local SQLite to MySQL / PostgreSQL for multiple teachers.', color: ACCENT },
        { num: '2', title: 'Teacher & Student Login', desc: 'Add authentication so students can view their own grade cards online.', color: ROYAL },
        { num: '3', title: 'Automated PDF Marksheets', desc: 'Export downloadable PDF transcripts directly from Java / Web UI.', color: GREEN },
        { num: '4', title: 'Attendance & Semester History', desc: 'Track attendance percentage and compare progress across semesters.', color: AMBER },
        { num: '5', title: 'AI Weak-Subject Alerts', desc: 'Use ML trends to suggest extra practice in low-scoring subjects.', color: NAVY }
    ];

    future.forEach((f, idx) => {
        const y = 1.12 + idx * 0.78;
        slide.addShape(pptx.ShapeType.roundRect, {
            x: 0.65, y, w: 8.7, h: 0.64,
            fill: { color: CARD_BG }, line: { color: BORDER, width: 1 }, rectRadius: 0.08
        });
        slide.addShape(pptx.ShapeType.roundRect, {
            x: 0.82, y: y + 0.12, w: 0.4, h: 0.4,
            fill: { color: f.color }, rectRadius: 0.08
        });
        slide.addText(f.num, {
            x: 0.82, y: y + 0.12, w: 0.4, h: 0.4,
            fontSize: 13, fontFace: 'Segoe UI', bold: true, color: WHITE, align: 'center', valign: 'middle'
        });
        slide.addText(f.title, {
            x: 1.4, y: y + 0.16, w: 2.7, h: 0.32,
            fontSize: 13, fontFace: 'Segoe UI', bold: true, color: NAVY
        });
        slide.addText(f.desc, {
            x: 4.15, y: y + 0.16, w: 5.0, h: 0.32,
            fontSize: 12, fontFace: 'Segoe UI', color: BODY_TEXT
        });
    });
}

// =============================================================
// SLIDE 12: CONCLUSION & THANK YOU
// =============================================================
{
    const slide = pptx.addSlide();
    addHeader(slide, 'Conclusion', 'Summary & Viva Presentation Closing', 12);

    addCard(slide, 0.65, 1.12, 8.7, 2.35, 'Project Summary', [
        'Replaces slow manual grading with instant, error-free automated evaluation.',
        'Demonstrates Core Java OOP, Collections, Comparator, Stream API, Threads & File I/O.',
        'Uses JDBC (DriverManager, Connection, PreparedStatement, ResultSet) for full SQLite CRUD.',
        'Provides a modern HTML/CSS/JS Web Dashboard synced via Java WebBridge (no heavy frameworks).'
    ], NAVY);

    // Thank You Banner
    slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.65, y: 3.72, w: 8.7, h: 1.35,
        fill: { color: NAVY }, line: { color: SKY, width: 1.5 }, rectRadius: 0.1
    });
    slide.addText('THANK YOU!', {
        x: 0.65, y: 3.86, w: 8.7, h: 0.55,
        fontSize: 28, fontFace: 'Segoe UI', bold: true, color: SKY, align: 'center'
    });
    slide.addText('Any Questions?   |   Live Demo Ready (Console App + JDBC Web Dashboard)', {
        x: 0.65, y: 4.48, w: 8.7, h: 0.4,
        fontSize: 12.5, fontFace: 'Segoe UI', color: WHITE, align: 'center'
    });
}

pptx.writeFile({ fileName: 'Student_Performance_Analytics_Presentation.pptx' })
    .then(() => console.log('Successfully generated 12-slide Student_Performance_Analytics_Presentation.pptx'))
    .catch(err => { console.error(err); process.exit(1); });
