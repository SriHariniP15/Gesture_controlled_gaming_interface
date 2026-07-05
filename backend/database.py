import os
import sqlite3
import time
from datetime import datetime

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "gesture_gaming.db")

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Initializes the database, creating all required tables and default mappings."""
    conn = get_db_connection()
    cursor = conn.cursor()

    # Mappings table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS mappings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            profile_name TEXT NOT NULL,
            gesture_name TEXT NOT NULL,
            action_name TEXT NOT NULL,
            key_code TEXT NOT NULL,
            UNIQUE(profile_name, gesture_name)
        )
    """)

    # Settings table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS settings (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
        )
    """)

    # Session history table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS session_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            start_time TEXT NOT NULL,
            end_time TEXT,
            total_gestures INTEGER DEFAULT 0,
            avg_accuracy REAL DEFAULT 0.0,
            avg_response_time REAL DEFAULT 0.0,
            session_duration INTEGER DEFAULT 0
        )
    """)

    # Gesture logs table for analytics
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS gesture_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id INTEGER,
            timestamp TEXT NOT NULL,
            gesture_name TEXT NOT NULL,
            mapped_action TEXT NOT NULL,
            response_time REAL NOT NULL,
            success INTEGER DEFAULT 1,
            FOREIGN KEY(session_id) REFERENCES session_history(id)
        )
    """)

    conn.commit()

    # Insert default settings if they don't exist
    default_settings = {
        "camera_index": "0",
        "min_detection_confidence": "0.7",
        "min_tracking_confidence": "0.7",
        "fps_limit": "30",
        "theme": "cyberpunk"
    }

    for key, val in default_settings.items():
        cursor.execute("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)", (key, val))

    # Insert default mappings for "Default Gaming" profile if they don't exist
    default_mappings = [
        ("Default Gaming", "Fist", "Jump", "space"),
        ("Default Gaming", "Victory Sign", "Shoot", "space"),  # Space or custom shoot key
        ("Default Gaming", "Open Palm", "Pause", "p"),
        ("Default Gaming", "Thumbs Up", "Reload", "r"),
        ("Default Gaming", "One Finger", "Sprint", "shift"),
        ("Default Gaming", "Two Fingers", "Interact", "e")
    ]

    for profile, gesture, action, key_code in default_mappings:
        cursor.execute("""
            INSERT OR IGNORE INTO mappings (profile_name, gesture_name, action_name, key_code)
            VALUES (?, ?, ?, ?)
        """, (profile, gesture, action, key_code))

    conn.commit()
    conn.close()

# --- Mappings CRUD operations ---

def get_profiles():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT DISTINCT profile_name FROM mappings")
    profiles = [row["profile_name"] for row in cursor.fetchall()]
    conn.close()
    return profiles

def get_mappings(profile_name):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT gesture_name, action_name, key_code FROM mappings WHERE profile_name = ?", (profile_name,))
    rows = cursor.fetchall()
    conn.close()
    return {row["gesture_name"]: {"action": row["action_name"], "key": row["key_code"]} for row in rows}

def save_mapping(profile_name, gesture_name, action_name, key_code):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
        INSERT OR REPLACE INTO mappings (profile_name, gesture_name, action_name, key_code)
        VALUES (?, ?, ?, ?)
    """, (profile_name, gesture_name, action_name, key_code))
    conn.commit()
    conn.close()

def delete_mapping(profile_name, gesture_name):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM mappings WHERE profile_name = ? AND gesture_name = ?", (profile_name, gesture_name))
    conn.commit()
    conn.close()

def delete_profile(profile_name):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM mappings WHERE profile_name = ?", (profile_name,))
    conn.commit()
    conn.close()

# --- Settings operations ---

def get_settings():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT key, value FROM settings")
    rows = cursor.fetchall()
    conn.close()
    settings_dict = {}
    for row in rows:
        key = row["key"]
        val = row["value"]
        if key in ["camera_index", "fps_limit"]:
            settings_dict[key] = int(val)
        elif key in ["min_detection_confidence", "min_tracking_confidence"]:
            settings_dict[key] = float(val)
        else:
            settings_dict[key] = val
    return settings_dict

def update_settings(settings_dict):
    conn = get_db_connection()
    cursor = conn.cursor()
    for key, val in settings_dict.items():
        cursor.execute("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)", (key, str(val)))
    conn.commit()
    conn.close()

# --- Session & Analytics Logging ---

def start_session():
    conn = get_db_connection()
    cursor = conn.cursor()
    start_time = datetime.now().isoformat()
    cursor.execute("INSERT INTO session_history (start_time) VALUES (?)", (start_time,))
    session_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return session_id

def log_gesture(session_id, gesture_name, action_name, response_time, success=1):
    conn = get_db_connection()
    cursor = conn.cursor()
    timestamp = datetime.now().isoformat()
    cursor.execute("""
        INSERT INTO gesture_logs (session_id, timestamp, gesture_name, mapped_action, response_time, success)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (session_id, timestamp, gesture_name, action_name, response_time, success))
    conn.commit()
    conn.close()

def end_session(session_id, total_gestures, avg_accuracy, avg_response_time, duration_seconds):
    conn = get_db_connection()
    cursor = conn.cursor()
    end_time = datetime.now().isoformat()
    cursor.execute("""
        UPDATE session_history 
        SET end_time = ?, total_gestures = ?, avg_accuracy = ?, avg_response_time = ?, session_duration = ?
        WHERE id = ?
    """, (end_time, total_gestures, avg_accuracy, avg_response_time, duration_seconds, session_id))
    conn.commit()
    conn.close()

def get_session_history():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM session_history ORDER BY id DESC")
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

def get_analytics():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # 1. Total detections by gesture (for Pie Chart)
    cursor.execute("""
        SELECT gesture_name, COUNT(*) as count, AVG(response_time) as avg_latency
        FROM gesture_logs
        GROUP BY gesture_name
    """)
    gesture_use = [dict(row) for row in cursor.fetchall()]

    # 2. Daily activity (Detections over past few days)
    cursor.execute("""
        SELECT strftime('%Y-%m-%d', timestamp) as date, COUNT(*) as count
        FROM gesture_logs
        GROUP BY date
        ORDER BY date ASC
        LIMIT 10
    """)
    daily_activity = [dict(row) for row in cursor.fetchall()]

    # 3. Accuracy trend
    cursor.execute("""
        SELECT strftime('%Y-%m-%d', timestamp) as date, 
               (SUM(success) * 100.0 / COUNT(*)) as accuracy
        FROM gesture_logs
        GROUP BY date
        ORDER BY date ASC
        LIMIT 10
    """)
    accuracy_trend = [dict(row) for row in cursor.fetchall()]

    # 4. Latency stats
    cursor.execute("""
        SELECT AVG(response_time) as avg_latency, MAX(response_time) as max_latency
        FROM gesture_logs
    """)
    latency_row = cursor.fetchone()
    latency_stats = dict(latency_row) if latency_row else {"avg_latency": 0, "max_latency": 0}

    # 5. Success/Fail totals
    cursor.execute("SELECT SUM(success) as success_count, COUNT(*) - SUM(success) as fail_count FROM gesture_logs")
    acc_row = cursor.fetchone()
    accuracy_stats = dict(acc_row) if acc_row else {"success_count": 0, "fail_count": 0}

    conn.close()
    
    return {
        "gesture_use": gesture_use,
        "daily_activity": daily_activity,
        "accuracy_trend": accuracy_trend,
        "latency_stats": latency_stats,
        "accuracy_stats": accuracy_stats
    }

# Initialize Database on Import
init_db()
