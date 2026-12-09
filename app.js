/**
 * Student Performance Analytics Tool - Frontend Application Engine
 * Pure Vanilla JavaScript (ES6) - Zero External Frameworks
 * Matches the exact Object-Oriented and Algorithmic Logic of StudentPerformanceAnalytics.java
 */

// Application State
let subjects = [];
let students = [];
let apiOnline = false;

// Sample Dataset (Default Chitkara Semester 3 Batch)
const SAMPLE_DATA = {
    subjects: ["Java Programming", "Data Structures", "Machine Learning", "Database Systems", "Discrete Mathematics"],
    students: [
        { roll: 101, name: "Tanmay Arora", marks: { "Java Programming": 92, "Data Structures": 88, "Machine Learning": 95, "Database Systems": 90, "Discrete Mathematics": 94 } },
        { roll: 102, name: "Ansh Arora", marks: { "Java Programming": 89, "Data Structures": 94, "Machine Learning": 90, "Database Systems": 91, "Discrete Mathematics": 87 } },
        { roll: 103, name: "Jaskaran Singh Bhinder", marks: { "Java Programming": 85, "Data Structures": 82, "Machine Learning": 88, "Database Systems": 86, "Discrete Mathematics": 84 } },
        { roll: 104, name: "Vishal", marks: { "Java Programming": 91, "Data Structures": 85, "Machine Learning": 87, "Database Systems": 93, "Discrete Mathematics": 89 } },
        { roll: 105, name: "Aarav Sharma", marks: { "Java Programming": 78, "Data Structures": 75, "Machine Learning": 80, "Database Systems": 72, "Discrete Mathematics": 76 } },
        { roll: 106, name: "Priya Patel", marks: { "Java Programming": 96, "Data Structures": 98, "Machine Learning": 94, "Database Systems": 95, "Discrete Mathematics": 97 } },
        { roll: 107, name: "Rohan Verma", marks: { "Java Programming": 62, "Data Structures": 58, "Machine Learning": 65, "Database Systems": 70, "Discrete Mathematics": 60 } },
        { roll: 108, name: "Simran Kaur", marks: { "Java Programming": 74, "Data Structures": 80, "Machine Learning": 78, "Database Systems": 75, "Discrete Mathematics": 72 } },
        { roll: 109, name: "Karan Deep", marks: { "Java Programming": 48, "Data Structures": 52, "Machine Learning": 45, "Database Systems": 50, "Discrete Mathematics": 46 } },
        { roll: 110, name: "Neha Gupta", marks: { "Java Programming": 88, "Data Structures": 86, "Machine Learning": 92, "Database Systems": 89, "Discrete Mathematics": 91 } }
    ]
};

// ==========================================================================
// 1. Core Analytics Functions (Matching Java Methods)
// ==========================================================================

function calculateTotalMarks(studentMarks) {
    let total = 0;
    for (let sub of subjects) {
        total += (studentMarks[sub] || 0);
    }
    return total;
}

function calculatePercentage(studentMarks) {
    if (!subjects || subjects.length === 0) return 0.0;
    const total = calculateTotalMarks(studentMarks);
    return (total / (subjects.length * 100)) * 100;
}

function calculateGrade(percentage) {
    if (percentage >= 90) return "A+";
    if (percentage >= 80) return "A";
    if (percentage >= 70) return "B";
    if (percentage >= 60) return "C";
    if (percentage >= 50) return "D";
    return "F";
}

function getHighestSubject(studentMarks) {
    let result = "-";
    let highest = -1;
    for (let sub of subjects) {
        const val = studentMarks[sub] !== undefined ? studentMarks[sub] : -1;
        if (val > highest) {
            highest = val;
            result = `${sub} (${highest})`;
        }
    }
    return result;
}

function getLowestSubject(studentMarks) {
    let result = "-";
    let lowest = 101;
    for (let sub of subjects) {
        const val = studentMarks[sub] !== undefined ? studentMarks[sub] : 101;
        if (val < lowest) {
            lowest = val;
            result = `${sub} (${lowest})`;
        }
    }
    return result;
}

/**
 * Java Comparator Equivalent:
 * Sorts descending by percentage, tie-breaking alphabetically on student name.
 */
function getRankedStudents() {
    return [...students].sort((s1, s2) => {
        const p1 = calculatePercentage(s1.marks);
        const p2 = calculatePercentage(s2.marks);
        if (p2 !== p1) {
            return p2 - p1; // Descending
        }
        return s1.name.localeCompare(s2.name); // Ascending alphabetical
    });
}

/**
 * Java Stream API Equivalent for Subject Statistics
 */
function getSubjectStatistics() {
    return subjects.map(sub => {
        if (students.length === 0) {
            return { subject: sub, average: 0, highest: 0, topStudent: "-", lowest: 0, lowStudent: "-" };
        }

        let total = 0;
        let highest = -1;
        let lowest = 101;
        let topStudent = "-";
        let lowStudent = "-";

        for (let s of students) {
            const mark = s.marks[sub] || 0;
            total += mark;
            if (mark > highest) {
                highest = mark;
                topStudent = s.name;
            }
            if (mark < lowest) {
                lowest = mark;
                lowStudent = s.name;
            }
        }

        return {
            subject: sub,
            average: total / students.length,
            highest: highest === -1 ? 0 : highest,
            topStudent: topStudent,
            lowest: lowest === 101 ? 0 : lowest,
            lowStudent: lowStudent
        };
    });
}

/**
 * Java Stream API Equivalent for Class Summary
 */
function getClassSummary() {
    if (students.length === 0) {
        return {
            totalStudents: 0,
            average: 0,
            passed: 0,
            failed: 0,
            topper: null,
            gradeCounts: { "A+": 0, "A": 0, "B": 0, "C": 0, "D": 0, "F": 0 }
        };
    }

    let totalPct = 0;
    let passed = 0;
    let topper = null;
    let maxPct = -1;
    const gradeCounts = { "A+": 0, "A": 0, "B": 0, "C": 0, "D": 0, "F": 0 };

    for (let s of students) {
        const pct = calculatePercentage(s.marks);
        totalPct += pct;
        const grade = calculateGrade(pct);
        gradeCounts[grade] = (gradeCounts[grade] || 0) + 1;

        if (grade !== "F") passed++;

        if (pct > maxPct) {
            maxPct = pct;
            topper = { ...s, percentage: pct, grade: grade };
        }
    }

    return {
        totalStudents: students.length,
        average: totalPct / students.length,
        passed: passed,
        failed: students.length - passed,
        topper: topper,
        gradeCounts: gradeCounts
    };
}

// ==========================================================================
// 2. Data Persistence (students.txt Formatting & Parsing)
// ==========================================================================

function formatStudentsTxt() {
    let out = "SUBJECTS";
    for (let sub of subjects) {
        out += "|" + sub.replace(/\|/g, "/");
    }
    out += "\n";

    for (let s of students) {
        out += `STUDENT|${s.roll}|${s.name.replace(/\|/g, "/")}`;
        for (let sub of subjects) {
            out += `|${s.marks[sub] !== undefined ? s.marks[sub] : 0}`;
        }
        out += "\n";
    }
    return out;
}

function parseStudentsTxt(content) {
    const lines = content.split(/\r?\n/);
    const newSubjects = [];
    const newStudents = [];

    for (let line of lines) {
        line = line.trim();
        if (!line) continue;

        const parts = line.split("|");
        if (parts[0] === "SUBJECTS") {
            for (let i = 1; i < parts.length; i++) {
                if (parts[i].trim()) newSubjects.push(parts[i].trim());
            }
        } else if (parts[0] === "STUDENT") {
            if (parts.length >= 3) {
                const roll = parseInt(parts[1], 10);
                const name = parts[2];
                const marks = {};
                for (let i = 0; i < newSubjects.length; i++) {
                    const markVal = parts[i + 3] !== undefined ? parseInt(parts[i + 3], 10) : 0;
                    marks[newSubjects[i]] = isNaN(markVal) ? 0 : markVal;
                }
                if (!isNaN(roll)) {
                    newStudents.push({ roll, name, marks });
                }
            }
        }
    }

    return { subjects: newSubjects, students: newStudents };
}

// ==========================================================================
// 3. API & Server Synchronization
// ==========================================================================

async function syncWithDisk() {
    showToast("Syncing with disk...", "info");
    const connected = await checkServerConnection();
    if (connected) {
        await fetchFromApi();
        showToast("Synchronized with students.txt successfully!", "success");
    } else {
        updateRawView();
        showToast("Running in Standalone Web Mode (LocalStorage synced).", "info");
    }
}

let jdbcOnline = false;

function getApiBase() {
    return window.location.port !== "8080" ? "http://localhost:8080" : "";
}

function formatStudentPayload(roll, name, marksObj) {
    let payload = `${roll}\n${name.replace(/[\r\n]/g, " ")}\n`;
    for (let sub of subjects) {
        payload += `${sub}=${marksObj[sub] !== undefined ? marksObj[sub] : 0}\n`;
    }
    return payload;
}

async function checkServerConnection() {
    const urls = ["/api/status", "http://localhost:8080/api/status"];
    for (let url of urls) {
        try {
            const res = await fetch(url, { cache: "no-store" });
            if (res.ok) {
                const info = await res.json();
                apiOnline = true;
                jdbcOnline = !!info.jdbcConnected;
                const badgeText = jdbcOnline
                    ? "🟢 Connected to Java JDBC (SQLite)"
                    : "🟢 Connected to Java Server (File Mode)";
                updateStatusIndicator(true, badgeText);
                updateJdbcTabStatus(jdbcOnline ? "Connected (SQLite JDBC Active)" : "Server Online (File Fallback)");
                return true;
            }
        } catch (e) {}
    }

    apiOnline = false;
    jdbcOnline = false;
    updateStatusIndicator(false, "🔵 Standalone Web Mode (LocalStorage)");
    updateJdbcTabStatus("Offline (Run run_web.bat for Live JDBC)");
    return false;
}

function updateJdbcTabStatus(text) {
    const el = document.getElementById("jdbcTabStatus");
    if (el) el.textContent = text;
}

function updateStatusIndicator(isOnline, text) {
    const dot = document.getElementById("statusDot");
    const label = document.getElementById("statusText");
    if (dot && label) {
        if (isOnline) {
            dot.className = "status-dot";
        } else {
            dot.className = "status-dot offline";
        }
        label.textContent = text;
    }
}

async function fetchFromApi() {
    try {
        const base = apiOnline && window.location.port !== "8080" ? "http://localhost:8080" : "";
        const res = await fetch(`${base}/api/data`, { cache: "no-store" });
        if (res.ok) {
            const data = await res.json();
            if (data.subjects && data.subjects.length > 0) {
                subjects = data.subjects;
                students = data.students || [];
                saveToLocalStorage();
                refreshUI();
            }
        }
    } catch (e) {
        console.warn("Could not fetch data from API:", e);
    }
}

async function persistData() {
    saveToLocalStorage();
    updateRawView();

    if (apiOnline) {
        try {
            const rawContent = formatStudentsTxt();
            const base = window.location.port !== "8080" ? "http://localhost:8080" : "";
            const res = await fetch(`${base}/api/save`, {
                method: "POST",
                headers: { "Content-Type": "text/plain; charset=UTF-8" },
                body: rawContent
            });
            if (res.ok) {
                console.log("[WebBridge] Synced data to disk.");
            }
        } catch (e) {
            console.error("Failed to sync data to Java backend:", e);
        }
    }
}

function saveToLocalStorage() {
    localStorage.setItem("spa_subjects", JSON.stringify(subjects));
    localStorage.setItem("spa_students", JSON.stringify(students));
}

function loadFromLocalStorage() {
    const savedSubs = localStorage.getItem("spa_subjects");
    const savedStuds = localStorage.getItem("spa_students");

    if (savedSubs && savedStuds) {
        try {
            subjects = JSON.parse(savedSubs);
            students = JSON.parse(savedStuds);
            return true;
        } catch (e) {}
    }
    return false;
}

function loadSampleDataset() {
    subjects = [...SAMPLE_DATA.subjects];
    students = JSON.parse(JSON.stringify(SAMPLE_DATA.students));
    persistData();
    refreshUI();
    showToast("Loaded sample Semester 3 AI/ML dataset (10 students).", "success");
}

// ==========================================================================
// 4. UI Rendering & Interactions
// ==========================================================================

function refreshUI() {
    updateTopStats();
    renderDashboardCharts();
    renderDashboardToppers();
    renderStudentsTable();
    renderRankings();
    renderSubjectStats();
    renderSubjectSetup();
    renderMarksInputs();
    updateRawView();
}

function updateTopStats() {
    const summary = getClassSummary();
    document.getElementById("statTotalStudents").textContent = summary.totalStudents;
    document.getElementById("statEnrollmentSub").textContent = `${summary.passed} Passed • ${summary.failed} Failed`;

    document.getElementById("statClassAverage").textContent = summary.average.toFixed(2) + "%";
    document.getElementById("statTotalSubjects").textContent = subjects.length;

    const passRate = summary.totalStudents > 0 ? ((summary.passed / summary.totalStudents) * 100).toFixed(1) : 0;
    document.getElementById("statPassRate").textContent = passRate + "%";
    document.getElementById("statPassFailCount").textContent = `${summary.passed} Passed • ${summary.failed} Failed`;

    if (summary.topper) {
        document.getElementById("statClassTopper").textContent = summary.topper.name;
        document.getElementById("statTopperSub").textContent = `Score: ${summary.topper.percentage.toFixed(2)}% (Grade ${summary.topper.grade})`;
    } else {
        document.getElementById("statClassTopper").textContent = "-";
        document.getElementById("statTopperSub").textContent = "No records yet";
    }

    document.getElementById("tabStudentCount").textContent = summary.totalStudents;
}

// Render Custom SVG Bar Charts
function renderDashboardCharts() {
    const summary = getClassSummary();
    const gradeContainer = document.getElementById("gradeChartContainer");
    const subjectContainer = document.getElementById("subjectChartContainer");

    // 1. Grade Distribution Chart
    const grades = ["A+", "A", "B", "C", "D", "F"];
    const gradeColors = {
        "A+": "#10B981",
        "A": "#0284C7",
        "B": "#22C55E",
        "C": "#F59E0B",
        "D": "#FB923C",
        "F": "#EF4444"
    };

    let maxGradeCount = 1;
    grades.forEach(g => {
        if (summary.gradeCounts[g] > maxGradeCount) maxGradeCount = summary.gradeCounts[g];
    });

    let gradeSvg = `<svg class="chart-svg" viewBox="0 0 500 220" xmlns="http://www.w3.org/2000/svg">`;
    // Grid Lines
    gradeSvg += `<line x1="50" y1="20" x2="470" y2="20" stroke="var(--border)" stroke-dasharray="4"/>`;
    gradeSvg += `<line x1="50" y1="95" x2="470" y2="95" stroke="var(--border)" stroke-dasharray="4"/>`;
    gradeSvg += `<line x1="50" y1="170" x2="470" y2="170" stroke="var(--border)" stroke-width="1.5"/>`;

    const barWidth = 42;
    const spacing = (420 - (grades.length * barWidth)) / (grades.length + 1);

    grades.forEach((g, idx) => {
        const count = summary.gradeCounts[g] || 0;
        const height = (count / maxGradeCount) * 140;
        const x = 50 + spacing + (idx * (barWidth + spacing));
        const y = 170 - height;
        const color = gradeColors[g];

        gradeSvg += `
            <rect x="${x}" y="${y}" width="${barWidth}" height="${height}" rx="5" fill="${color}" opacity="0.9">
                <title>${g}: ${count} student(s)</title>
            </rect>
            <text x="${x + barWidth / 2}" y="${y - 8}" text-anchor="middle" font-size="12" font-weight="bold" fill="var(--text-primary)">${count}</text>
            <text x="${x + barWidth / 2}" y="192" text-anchor="middle" font-size="12" font-weight="600" fill="var(--text-secondary)">${g}</text>
        `;
    });
    gradeSvg += `</svg>`;
    gradeContainer.innerHTML = gradeSvg;

    // 2. Subject Average Chart
    const subStats = getSubjectStatistics();
    let subSvg = `<svg class="chart-svg" viewBox="0 0 500 220" xmlns="http://www.w3.org/2000/svg">`;
    subSvg += `<line x1="50" y1="20" x2="470" y2="20" stroke="var(--border)" stroke-dasharray="4"/>`;
    subSvg += `<line x1="50" y1="95" x2="470" y2="95" stroke="var(--border)" stroke-dasharray="4"/>`;
    subSvg += `<line x1="50" y1="170" x2="470" y2="170" stroke="var(--border)" stroke-width="1.5"/>`;

    const subCount = subStats.length || 1;
    const subBarWidth = Math.min(48, Math.max(26, 360 / subCount - 15));
    const subSpacing = (420 - (subCount * subBarWidth)) / (subCount + 1);

    subStats.forEach((s, idx) => {
        const avg = s.average;
        const height = (avg / 100) * 140;
        const x = 50 + subSpacing + (idx * (subBarWidth + subSpacing));
        const y = 170 - height;
        const shortName = s.subject.length > 9 ? s.subject.substring(0, 7) + ".." : s.subject;

        subSvg += `
            <rect x="${x}" y="${y}" width="${subBarWidth}" height="${height}" rx="5" fill="var(--accent)" opacity="0.85">
                <title>${s.subject}: ${avg.toFixed(1)}/100</title>
            </rect>
            <text x="${x + subBarWidth / 2}" y="${y - 7}" text-anchor="middle" font-size="11" font-weight="bold" fill="var(--text-primary)">${avg.toFixed(0)}</text>
            <text x="${x + subBarWidth / 2}" y="192" text-anchor="middle" font-size="10.5" font-weight="600" fill="var(--text-secondary)">${shortName}</text>
        `;
    });
    subSvg += `</svg>`;
    subjectContainer.innerHTML = subSvg;
}

function renderDashboardToppers() {
    const tbody = document.getElementById("dashboardToppersBody");
    const ranked = getRankedStudents().slice(0, 5);

    if (ranked.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 30px;">No student records available yet. Add students to view rankings.</td></tr>`;
        return;
    }

    tbody.innerHTML = ranked.map((s, idx) => {
        const total = calculateTotalMarks(s.marks);
        const max = subjects.length * 100;
        const pct = calculatePercentage(s.marks);
        const grade = calculateGrade(pct);

        let rankBadge = `<span class="rank-badge rank-other">#${idx + 1}</span>`;
        if (idx === 0) rankBadge = `<span class="rank-badge rank-1">🥇</span>`;
        if (idx === 1) rankBadge = `<span class="rank-badge rank-2">🥈</span>`;
        if (idx === 2) rankBadge = `<span class="rank-badge rank-3">🥉</span>`;

        return `
            <tr>
                <td>${rankBadge}</td>
                <td><strong>${s.roll}</strong></td>
                <td>${s.name}</td>
                <td>${total} / ${max}</td>
                <td><strong>${pct.toFixed(2)}%</strong></td>
                <td><span class="badge-grade grade-${grade.replace('+', '-plus')}">${grade}</span></td>
                <td><button class="btn btn-secondary btn-sm" onclick="openReportModal(${s.roll})">View Report</button></td>
            </tr>
        `;
    }).join("");
}

function renderStudentsTable() {
    const tbody = document.getElementById("studentsTableBody");
    const searchVal = document.getElementById("studentSearchInput").value.trim().toLowerCase();
    const gradeVal = document.getElementById("gradeFilterSelect").value;

    const filtered = students.filter(s => {
        const matchesSearch = !searchVal ||
            s.name.toLowerCase().includes(searchVal) ||
            s.roll.toString().includes(searchVal);

        const pct = calculatePercentage(s.marks);
        const grade = calculateGrade(pct);
        const matchesGrade = gradeVal === "ALL" || grade === gradeVal;

        return matchesSearch && matchesGrade;
    });

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" style="text-align: center; color: var(--text-muted); padding: 30px;">No students match the current query.</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(s => {
        const total = calculateTotalMarks(s.marks);
        const max = subjects.length * 100;
        const pct = calculatePercentage(s.marks);
        const grade = calculateGrade(pct);
        const highestSub = getHighestSubject(s.marks);
        const lowestSub = getLowestSubject(s.marks);

        return `
            <tr>
                <td><strong>${s.roll}</strong></td>
                <td><span style="font-weight: 600;">${s.name}</span></td>
                <td>${total} / ${max}</td>
                <td><strong>${pct.toFixed(2)}%</strong></td>
                <td><span class="badge-grade grade-${grade.replace('+', '-plus')}">${grade}</span></td>
                <td><span style="color: var(--success); font-weight: 500;">${highestSub}</span></td>
                <td><span style="color: var(--danger); font-weight: 500;">${lowestSub}</span></td>
                <td style="text-align: right;">
                    <div style="display: flex; gap: 6px; justify-content: flex-end;">
                        <button class="btn btn-secondary btn-sm" onclick="openReportModal(${s.roll})">📄 Report</button>
                        <button class="btn btn-secondary btn-sm" onclick="openEditModal(${s.roll})" title="Update student record">✏️ Edit</button>
                        <button class="btn btn-secondary btn-sm" style="color: var(--danger);" onclick="deleteStudent(${s.roll})" title="Delete record">🗑️</button>
                    </div>
                </td>
            </tr>
        `;
    }).join("");
}

function renderRankings() {
    const tbody = document.getElementById("rankingsTableBody");
    const podium = document.getElementById("podiumContainer");
    const ranked = getRankedStudents();

    // Top 3 Podium
    if (ranked.length >= 1) {
        const top3 = ranked.slice(0, 3);
        const medals = ["🥇 1st Place (Gold)", "🥈 2nd Place (Silver)", "🥉 3rd Place (Bronze)"];
        const medalColors = ["#F59E0B", "#64748B", "#EA580C"];

        podium.innerHTML = top3.map((s, idx) => {
            const pct = calculatePercentage(s.marks);
            const grade = calculateGrade(pct);
            return `
                <div class="card" style="border-top: 4px solid ${medalColors[idx]}; text-align: center; padding: 20px;">
                    <div style="font-size: 13px; font-weight: 700; color: ${medalColors[idx]}; text-transform: uppercase; margin-bottom: 8px;">${medals[idx]}</div>
                    <div style="font-size: 19px; font-weight: 800; color: var(--text-primary);">${s.name}</div>
                    <div style="font-size: 13px; color: var(--text-secondary); margin-bottom: 12px;">Roll: ${s.roll}</div>
                    <div style="font-size: 26px; font-weight: 800; color: var(--accent);">${pct.toFixed(2)}%</div>
                    <div style="margin-top: 8px;"><span class="badge-grade grade-${grade.replace('+', '-plus')}">Grade ${grade}</span></div>
                </div>
            `;
        }).join("");
    } else {
        podium.innerHTML = "";
    }

    // Full Ranking Table
    if (ranked.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" style="text-align: center; color: var(--text-muted); padding: 30px;">No records available for ranking.</td></tr>`;
        return;
    }

    tbody.innerHTML = ranked.map((s, idx) => {
        const total = calculateTotalMarks(s.marks);
        const max = subjects.length * 100;
        const pct = calculatePercentage(s.marks);
        const grade = calculateGrade(pct);
        const bestSub = getHighestSubject(s.marks);

        return `
            <tr>
                <td><strong>#${idx + 1}</strong></td>
                <td>${s.roll}</td>
                <td><strong>${s.name}</strong></td>
                <td>${total} / ${max}</td>
                <td><strong>${pct.toFixed(2)}%</strong></td>
                <td><span class="badge-grade grade-${grade.replace('+', '-plus')}">${grade}</span></td>
                <td>${bestSub}</td>
                <td><button class="btn btn-secondary btn-sm" onclick="openReportModal(${s.roll})">View Report</button></td>
            </tr>
        `;
    }).join("");
}

function renderSubjectStats() {
    const container = document.getElementById("subjectStatsContainer");
    const stats = getSubjectStatistics();

    if (stats.length === 0) {
        container.innerHTML = `<p style="color: var(--text-muted);">No subjects configured.</p>`;
        return;
    }

    container.innerHTML = stats.map(s => {
        return `
            <div class="card" style="border-left: 4px solid var(--accent);">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px;">
                    <div>
                        <h3 style="font-size: 17px; font-weight: 700; color: var(--text-primary);">${s.subject}</h3>
                        <span style="font-size: 12px; color: var(--text-muted);">Evaluated on 100 marks scale</span>
                    </div>
                    <span class="badge-grade grade-A" style="font-size: 14px;">Avg: ${s.average.toFixed(1)}</span>
                </div>

                <!-- Progress Bar -->
                <div style="background: var(--border); border-radius: 6px; height: 10px; width: 100%; overflow: hidden; margin-bottom: 16px;">
                    <div style="background: var(--accent); height: 100%; width: ${Math.min(100, s.average)}%;"></div>
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; font-size: 13px;">
                    <div style="background: var(--bg-card-subtle); padding: 10px; border-radius: 6px;">
                        <span style="color: var(--success); font-weight: 600; display: block;">Highest Marks</span>
                        <strong>${s.highest} / 100</strong>
                        <span style="display: block; font-size: 11.5px; color: var(--text-secondary); margin-top: 2px;">By: ${s.topStudent}</span>
                    </div>

                    <div style="background: var(--bg-card-subtle); padding: 10px; border-radius: 6px;">
                        <span style="color: var(--danger); font-weight: 600; display: block;">Lowest Marks</span>
                        <strong>${s.lowest} / 100</strong>
                        <span style="display: block; font-size: 11.5px; color: var(--text-secondary); margin-top: 2px;">By: ${s.lowStudent}</span>
                    </div>
                </div>
            </div>
        `;
    }).join("");
}

function renderSubjectSetup() {
    const container = document.getElementById("currentSubjectsList");
    document.getElementById("configSubjectCount").textContent = subjects.length;

    if (subjects.length === 0) {
        container.innerHTML = `<span style="color: var(--text-muted);">No subjects configured yet. Add one below.</span>`;
        return;
    }

    container.innerHTML = subjects.map(sub => `
        <span style="background: var(--accent-soft); color: var(--accent); border: 1px solid var(--accent); padding: 6px 14px; border-radius: 20px; font-size: 13px; font-weight: 600; display: inline-flex; align-items: center; gap: 6px;">
            📚 ${sub}
        </span>
    `).join("");
}

function renderMarksInputs() {
    const container = document.getElementById("marksInputContainer");
    if (subjects.length === 0) {
        container.innerHTML = `<p style="color: var(--danger); font-size: 13px;">Please add at least one subject in 'Subject Setup' first.</p>`;
        return;
    }

    container.innerHTML = subjects.map(sub => `
        <div class="mark-box">
            <label for="mark_${sub.replace(/\s+/g, '_')}">${sub} (0-100):</label>
            <input type="number" id="mark_${sub.replace(/\s+/g, '_')}" data-subject="${sub}" class="form-control mark-input" min="0" max="100" placeholder="0-100" required>
        </div>
    `).join("");

    // Add live calculation listeners
    document.querySelectorAll(".mark-input").forEach(input => {
        input.addEventListener("input", updateAddStudentPreview);
    });
}

function updateAddStudentPreview() {
    let total = 0;
    let validCount = 0;
    let hasInvalid = false;

    document.querySelectorAll(".mark-input").forEach(inp => {
        const val = parseInt(inp.value, 10);
        if (!isNaN(val)) {
            if (val < 0 || val > 100) {
                inp.classList.add("invalid");
                hasInvalid = true;
            } else {
                inp.classList.remove("invalid");
                total += val;
                validCount++;
            }
        }
    });

    const previewTotal = document.getElementById("previewTotal");
    const previewPercentage = document.getElementById("previewPercentage");
    const previewGrade = document.getElementById("previewGrade");

    if (hasInvalid) {
        previewPercentage.textContent = "Error: Marks must be 0-100";
        previewPercentage.style.color = "var(--danger)";
        return;
    }

    previewPercentage.style.color = "";
    const max = subjects.length * 100;
    previewTotal.textContent = `${total} / ${max}`;

    const pct = subjects.length > 0 ? (total / max) * 100 : 0;
    previewPercentage.textContent = `${pct.toFixed(2)}%`;

    const grade = calculateGrade(pct);
    previewGrade.textContent = `Grade ${grade}`;
    previewGrade.className = `badge-grade grade-${grade.replace('+', '-plus')}`;
}

function updateRawView() {
    const textarea = document.getElementById("rawFileTextarea");
    if (textarea) {
        textarea.value = formatStudentsTxt();
    }
}

// ==========================================================================
// 5. Modals & Actions
// ==========================================================================

function openReportModal(roll) {
    const student = students.find(s => s.roll === roll);
    if (!student) return;

    const total = calculateTotalMarks(student.marks);
    const max = subjects.length * 100;
    const pct = calculatePercentage(student.marks);
    const grade = calculateGrade(pct);
    const highestSub = getHighestSubject(student.marks);
    const lowestSub = getLowestSubject(student.marks);

    const body = document.getElementById("reportBody");
    body.innerHTML = `
        <div class="report-card-visual" id="printableReport">
            <div class="report-header-banner">
                <h2 style="font-size: 18px; color: var(--primary); text-transform: uppercase;">Chitkara University</h2>
                <div style="font-size: 12px; color: var(--text-secondary);">Department of Computer Science & Engineering (AI & ML)</div>
                <div style="font-size: 14px; font-weight: bold; margin-top: 6px; color: var(--accent);">STUDENT PERFORMANCE REPORT</div>
            </div>

            <div class="report-grid">
                <div><strong>Roll Number:</strong> ${student.roll}</div>
                <div><strong>Student Name:</strong> ${student.name}</div>
            </div>

            <table class="data-table" style="margin: 15px 0;">
                <thead>
                    <tr>
                        <th>Subject Name</th>
                        <th style="text-align: right;">Marks Obtained</th>
                        <th style="text-align: right;">Maximum Marks</th>
                    </tr>
                </thead>
                <tbody>
                    ${subjects.map(sub => `
                        <tr>
                            <td>${sub}</td>
                            <td style="text-align: right; font-weight: 600;">${student.marks[sub] !== undefined ? student.marks[sub] : 0}</td>
                            <td style="text-align: right;">100</td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; background: var(--bg-card); padding: 14px; border-radius: 6px; border: 1px solid var(--border); font-size: 13.5px;">
                <div>Total Score: <strong>${total} / ${max}</strong></div>
                <div>Percentage: <strong>${pct.toFixed(2)}%</strong></div>
                <div>Grade: <span class="badge-grade grade-${grade.replace('+', '-plus')}">${grade}</span></div>
                <div>Strongest: <strong style="color: var(--success);">${highestSub}</strong></div>
                <div>Needs Focus: <strong style="color: var(--danger);">${lowestSub}</strong></div>
            </div>
        </div>
    `;

    document.getElementById("reportModal").classList.add("active");
}

function closeReportModal() {
    document.getElementById("reportModal").classList.remove("active");
}

function printReportCard() {
    window.print();
}

async function deleteStudent(roll) {
    const student = students.find(s => s.roll === roll);
    if (!student) return;

    if (confirm(`Are you sure you want to remove ${student.name} (Roll: ${roll})?`)) {
        if (apiOnline && jdbcOnline) {
            try {
                const res = await fetch(`${getApiBase()}/api/student/delete`, {
                    method: "POST",
                    headers: { "Content-Type": "text/plain; charset=UTF-8" },
                    body: String(roll)
                });
                if (!res.ok) {
                    const err = await res.json();
                    showToast(err.error || "JDBC delete failed.", "error");
                    return;
                }
            } catch (e) {
                console.error("JDBC delete error:", e);
            }
        }

        students = students.filter(s => s.roll !== roll);
        saveToLocalStorage();
        updateRawView();
        refreshUI();
        showToast(`[JDBC DELETE] Removed record for ${student.name}.`, "info");
    }
}

function openEditModal(roll) {
    const student = students.find(s => s.roll === roll);
    if (!student) return;

    document.getElementById("editRoll").value = student.roll;
    document.getElementById("editName").value = student.name;

    const container = document.getElementById("editMarksContainer");
    container.innerHTML = subjects.map(sub => `
        <div class="mark-box">
            <label for="edit_mark_${sub.replace(/\s+/g, '_')}">${sub} (0-100):</label>
            <input type="number" id="edit_mark_${sub.replace(/\s+/g, '_')}" data-subject="${sub}" class="form-control edit-mark-input" min="0" max="100" value="${student.marks[sub] !== undefined ? student.marks[sub] : 0}" required>
        </div>
    `).join("");

    document.getElementById("editStudentModal").classList.add("active");
}

function closeEditModal() {
    document.getElementById("editStudentModal").classList.remove("active");
}

function promptResetCurriculum() {
    const countStr = prompt("How many subjects do you want to configure for the new curriculum?", "3");
    if (!countStr) return;

    const count = parseInt(countStr, 10);
    if (isNaN(count) || count <= 0) {
        alert("Please enter a valid positive number.");
        return;
    }

    const newSubs = [];
    for (let i = 0; i < count; i++) {
        let name = prompt(`Enter subject ${i + 1} name:`, `Subject ${i + 1}`);
        if (!name || !name.trim()) name = `Subject ${i + 1}`;
        newSubs.push(name.trim());
    }

    subjects = newSubs;
    // Adapt student records to new subjects
    students.forEach(s => {
        const newMarks = {};
        subjects.forEach(sub => newMarks[sub] = 0);
        s.marks = newMarks;
    });

    persistData();
    refreshUI();
    showToast(`Configured ${count} subjects successfully.`, "success");
}

function exportStudentsFile() {
    const content = formatStudentsTxt();
    downloadBlob(content, "students.txt", "text/plain");
    showToast("Downloaded students.txt file.", "success");
}

function exportBackupFile() {
    const content = formatStudentsTxt();
    downloadBlob(content, "students_backup.txt", "text/plain");
    showToast("Downloaded students_backup.txt file.", "success");
}

function downloadBlob(content, filename, contentType) {
    const blob = new Blob([content], { type: contentType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function showToast(message, type = "info") {
    const container = document.getElementById("toastContainer");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${type === 'success' ? '✅' : type === 'error' ? '⚠️' : 'ℹ️'}</span> ${message}`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = "0";
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

function switchTab(tabId) {
    document.querySelectorAll(".nav-tab").forEach(tab => {
        tab.classList.toggle("active", tab.getAttribute("data-tab") === tabId);
    });

    document.querySelectorAll(".tab-pane").forEach(pane => {
        pane.classList.toggle("active", pane.id === tabId);
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
}

// ==========================================================================
// 6. Initialization & Event Listeners
// ==========================================================================

document.addEventListener("DOMContentLoaded", async () => {
    // 1. Setup Tab Switching
    document.querySelectorAll(".nav-tab").forEach(tab => {
        tab.addEventListener("click", () => {
            const target = tab.getAttribute("data-tab");
            switchTab(target);
        });
    });

    // 2. Setup Theme Toggle
    const themeBtn = document.getElementById("themeToggleBtn");
    const savedTheme = localStorage.getItem("spa_theme") || "light";
    document.documentElement.setAttribute("data-theme", savedTheme);
    themeBtn.textContent = savedTheme === "dark" ? "☀️ Light" : "🌙 Dark";

    themeBtn.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme");
        const next = current === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        localStorage.setItem("spa_theme", next);
        themeBtn.textContent = next === "dark" ? "☀️ Light" : "🌙 Dark";
        renderDashboardCharts(); // Redraw charts for theme colors
    });

    // 3. Sync Disk Button
    document.getElementById("syncDiskBtn").addEventListener("click", syncWithDisk);

    // 4. Setup Add Student Form (JDBC CREATE)
    document.getElementById("addStudentForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const rollInput = document.getElementById("inputRoll");
        const nameInput = document.getElementById("inputName");

        const roll = parseInt(rollInput.value, 10);
        const name = nameInput.value.trim();

        if (isNaN(roll)) {
            showToast("Roll number must be a valid number.", "error");
            return;
        }

        // Duplicate Roll Validation (Matches Java findStudent check)
        if (students.some(s => s.roll === roll)) {
            showToast(`Roll number ${roll} already exists. Please choose a unique roll number.`, "error");
            rollInput.focus();
            return;
        }

        // Validate Marks
        const marks = {};
        let hasError = false;

        document.querySelectorAll(".mark-input").forEach(inp => {
            const sub = inp.getAttribute("data-subject");
            const val = parseInt(inp.value, 10);

            if (isNaN(val) || val < 0 || val > 100) {
                inp.classList.add("invalid");
                hasError = true;
            } else {
                marks[sub] = val;
            }
        });

        if (hasError) {
            showToast("InvalidMarksException: All marks must be between 0 and 100.", "error");
            return;
        }

        if (apiOnline && jdbcOnline) {
            try {
                const res = await fetch(`${getApiBase()}/api/student/create`, {
                    method: "POST",
                    headers: { "Content-Type": "text/plain; charset=UTF-8" },
                    body: formatStudentPayload(roll, name, marks)
                });
                if (!res.ok) {
                    const err = await res.json();
                    showToast(err.error || "JDBC insert failed.", "error");
                    return;
                }
            } catch (err) {
                console.error("JDBC insert error:", err);
            }
        }

        // Add Student Object (Matches Java Student constructor)
        const newStudent = { roll, name, marks };
        students.push(newStudent);

        if (!(apiOnline && jdbcOnline)) {
            persistData();
        } else {
            saveToLocalStorage();
            updateRawView();
        }
        refreshUI();

        // Notification Thread equivalent
        showToast(`[JDBC CREATE] Marks record added for ${name}.`, "success");

        // Reset Form
        e.target.reset();
        updateAddStudentPreview();

        // Automatically open the report modal (matches Java student.printReport() right after adding)
        openReportModal(roll);
    });

    // 4b. Setup Edit / Update Student Form (JDBC UPDATE)
    document.getElementById("editStudentForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const roll = parseInt(document.getElementById("editRoll").value, 10);
        const name = document.getElementById("editName").value.trim();

        if (!name) {
            showToast("Student name cannot be empty.", "error");
            return;
        }

        const updatedMarks = {};
        let hasError = false;

        document.querySelectorAll(".edit-mark-input").forEach(inp => {
            const sub = inp.getAttribute("data-subject");
            const val = parseInt(inp.value, 10);
            if (isNaN(val) || val < 0 || val > 100) {
                inp.classList.add("invalid");
                hasError = true;
            } else {
                inp.classList.remove("invalid");
                updatedMarks[sub] = val;
            }
        });

        if (hasError) {
            showToast("InvalidMarksException: All marks must be between 0 and 100.", "error");
            return;
        }

        if (apiOnline && jdbcOnline) {
            try {
                const res = await fetch(`${getApiBase()}/api/student/update`, {
                    method: "POST",
                    headers: { "Content-Type": "text/plain; charset=UTF-8" },
                    body: formatStudentPayload(roll, name, updatedMarks)
                });
                if (!res.ok) {
                    const err = await res.json();
                    showToast(err.error || "JDBC update failed.", "error");
                    return;
                }
            } catch (err) {
                console.error("JDBC update error:", err);
            }
        }

        const student = students.find(s => s.roll === roll);
        if (student) {
            student.name = name;
            student.marks = updatedMarks;
        }

        if (!(apiOnline && jdbcOnline)) {
            persistData();
        } else {
            saveToLocalStorage();
            updateRawView();
        }
        refreshUI();
        closeEditModal();
        showToast(`[JDBC UPDATE] Record updated for ${name} (Roll: ${roll}).`, "success");
    });

    // 5. Setup Add Subject Form
    document.getElementById("addSubjectForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const subInput = document.getElementById("newSubjectName");
        const newSub = subInput.value.trim();

        if (!newSub) return;

        if (subjects.some(s => s.toLowerCase() === newSub.toLowerCase())) {
            showToast(`Subject "${newSub}" already exists.`, "error");
            return;
        }

        if (apiOnline && jdbcOnline) {
            try {
                await fetch(`${getApiBase()}/api/subject/add`, {
                    method: "POST",
                    headers: { "Content-Type": "text/plain; charset=UTF-8" },
                    body: newSub
                });
            } catch (err) {
                console.error("JDBC add subject error:", err);
            }
        }

        subjects.push(newSub);
        // Initialize 0 marks for existing students
        students.forEach(s => {
            if (s.marks[newSub] === undefined) s.marks[newSub] = 0;
        });

        if (!(apiOnline && jdbcOnline)) {
            persistData();
        } else {
            saveToLocalStorage();
            updateRawView();
        }
        refreshUI();
        showToast(`[JDBC CREATE] Added new subject: ${newSub}`, "success");
        subInput.value = "";
    });

    // 6. Search & Filters
    document.getElementById("studentSearchInput").addEventListener("input", renderStudentsTable);
    document.getElementById("gradeFilterSelect").addEventListener("change", renderStudentsTable);
    document.getElementById("resetFiltersBtn").addEventListener("click", () => {
        document.getElementById("studentSearchInput").value = "";
        document.getElementById("gradeFilterSelect").value = "ALL";
        renderStudentsTable();
    });

    // 7. File Upload Handler
    document.getElementById("fileUploadInput").addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const content = event.target.result;
            const parsed = parseStudentsTxt(content);
            if (parsed.subjects.length > 0) {
                subjects = parsed.subjects;
                students = parsed.students;
                persistData();
                refreshUI();
                showToast(`Successfully loaded ${students.length} students across ${subjects.length} subjects from ${file.name}!`, "success");
            } else {
                showToast("File does not contain valid SUBJECTS header.", "error");
            }
        };
        reader.readAsText(file);
    });

    // 8. Load Data & Sync
    const hasLocal = loadFromLocalStorage();
    if (!hasLocal) {
        // Load default Chitkara sample data
        subjects = [...SAMPLE_DATA.subjects];
        students = JSON.parse(JSON.stringify(SAMPLE_DATA.students));
        saveToLocalStorage();
    }

    refreshUI();

    // Check if Java WebBridge is running
    const isBridgeOnline = await checkServerConnection();
    if (isBridgeOnline) {
        await fetchFromApi();
    }
});
