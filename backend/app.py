from flask import Flask, Response, jsonify, request
from flask_cors import CORS
import os
import sys

# Ensure backend directory is in python search path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.database import (
    get_profiles, get_mappings, save_mapping, delete_mapping, delete_profile,
    get_settings, update_settings, get_session_history, get_analytics
)
from backend.gesture_engine import GestureEngine

app = Flask(__name__)
# Enable CORS for integration with localhost:3000 / localhost:5173 React clients
CORS(app, resources={r"/*": {"origins": "*"}})

# Global CV Engine instance
engine = GestureEngine()

@app.route('/video_feed')
def video_feed():
    """MJPEG stream boundary endpoint for React client consumption."""
    if not engine.active:
        # If camera not active, start it automatically on stream request
        engine.start()
        
    return Response(
        engine.generate_mjpeg_stream(),
        mimetype='multipart/x-mixed-replace; boundary=frame'
    )

@app.route('/api/control', methods=['POST'])
def control_camera():
    """Starts or stops the background computer vision pipeline thread."""
    data = request.json or {}
    action = data.get("action", "").lower()
    
    if action == "start":
        engine.start()
        return jsonify({"status": "success", "message": "Gesture Engine Started", "stats": engine.get_stats()})
    elif action == "stop":
        engine.stop()
        return jsonify({"status": "success", "message": "Gesture Engine Stopped", "stats": engine.get_stats()})
    else:
        return jsonify({"status": "error", "message": "Invalid Action. Select 'start' or 'stop'."}), 400

@app.route('/api/stats', methods=['GET'])
def get_live_stats():
    """Returns real-time session statistics, active mappings, and gesture logs."""
    return jsonify(engine.get_stats())

# --- Profiles & Mappings API ---

@app.route('/api/profiles', methods=['GET'])
def list_profiles():
    """Retrieves all custom and default gesture profiles."""
    try:
        profiles = get_profiles()
        # Ensure at least 'Default Gaming' exists
        if not profiles:
            profiles = ["Default Gaming"]
        return jsonify({"status": "success", "profiles": profiles})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/api/profiles/select', methods=['POST'])
def select_profile():
    """Sets the active profile in the engine and loads its mappings."""
    data = request.json or {}
    profile_name = data.get("profile", "Default Gaming")
    try:
        engine.change_profile(profile_name)
        return jsonify({
            "status": "success", 
            "message": f"Active profile changed to '{profile_name}'",
            "mappings": engine.mappings
        })
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/api/mappings/<profile_name>', methods=['GET'])
def get_profile_mappings(profile_name):
    """Retrieves gesture mapping details for a specific profile."""
    try:
        mappings = get_mappings(profile_name)
        return jsonify({"status": "success", "profile": profile_name, "mappings": mappings})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/api/mappings/<profile_name>', methods=['POST'])
def update_profile_mapping(profile_name):
    """Adds or updates a gesture key configuration."""
    data = request.json or {}
    gesture_name = data.get("gesture_name")
    action_name = data.get("action_name")
    key_code = data.get("key_code")
    
    if not all([gesture_name, action_name, key_code]):
        return jsonify({"status": "error", "message": "Missing gesture_name, action_name, or key_code"}), 400
        
    try:
        save_mapping(profile_name, gesture_name, action_name, key_code)
        engine.load_configurations() # Refresh active states in engine
        return jsonify({"status": "success", "message": f"Mapping updated for gesture '{gesture_name}'"})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/api/mappings/<profile_name>/<gesture_name>', methods=['DELETE'])
def delete_profile_mapping(profile_name, gesture_name):
    """Removes a gesture mapping from a profile."""
    try:
        delete_mapping(profile_name, gesture_name)
        engine.load_configurations() # Refresh active states in engine
        return jsonify({"status": "success", "message": f"Mapping deleted for gesture '{gesture_name}'"})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/api/profiles/<profile_name>', methods=['DELETE'])
def remove_profile(profile_name):
    """Deletes an entire custom control profile."""
    if profile_name == "Default Gaming":
        return jsonify({"status": "error", "message": "Cannot delete the default gaming profile."}), 400
        
    try:
        delete_profile(profile_name)
        # Fallback to default
        if engine.active_profile == profile_name:
            engine.change_profile("Default Gaming")
        return jsonify({"status": "success", "message": f"Profile '{profile_name}' deleted."})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

# --- Settings API ---

@app.route('/api/settings', methods=['GET', 'POST'])
def manage_settings():
    """Retrieves or overwrites global user preferences and CV variables."""
    if request.method == 'GET':
        try:
            return jsonify({"status": "success", "settings": get_settings()})
        except Exception as e:
            return jsonify({"status": "error", "message": str(e)}), 500
    else:
        data = request.json or {}
        try:
            update_settings(data)
            engine.load_configurations() # Reload in engine thread
            return jsonify({"status": "success", "message": "Settings updated successfully.", "settings": engine.settings})
        except Exception as e:
            return jsonify({"status": "error", "message": str(e)}), 500

# --- History & Analytics API ---

@app.route('/api/history', methods=['GET'])
def list_session_history():
    """Gets list of historical gaming sessions."""
    try:
        history = get_session_history()
        return jsonify({"status": "success", "history": history})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/api/analytics', methods=['GET'])
def get_analytics_payload():
    """Fetches high-tech aggregated charts and telemetry stats."""
    try:
        payload = get_analytics()
        return jsonify({"status": "success", "analytics": payload})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

# Shut down background engine thread cleanly on API exit
def cleanup():
    if engine.active:
        engine.stop()

import atexit
atexit.register(cleanup)

if __name__ == '__main__':
    # Clean run on local host port 5000
    app.run(host='0.0.0.0', port=5000, debug=False, threaded=True)
