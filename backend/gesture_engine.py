import cv2
import mediapipe as mp
import pyautogui
import time
import threading
import math
import random
from backend.database import get_settings, get_mappings, start_session, log_gesture, end_session

# Optimize PyAutoGUI for game responsiveness
pyautogui.PAUSE = 0.0
pyautogui.FAILSAFE = False

class GestureEngine:
    def __init__(self):
        self.active = False
        self.thread = None
        self.lock = threading.Lock()
        
        # Thread-safe states
        self.latest_frame = None
        self.latest_gesture = "None"
        self.latest_action = "None"
        self.fps = 0.0
        self.latency = 0.0
        self.hand_detected = False
        
        # Session metrics
        self.session_id = None
        self.session_start_time = None
        self.total_detections = 0
        self.success_count = 0
        self.fail_count = 0
        self.total_response_time = 0.0
        
        # Mappings and settings
        self.mappings = {}
        self.settings = {}
        self.active_profile = "Default Gaming"
        self.load_configurations()

        # MediaPipe initialization
        self.mp_hands = mp.solutions.hands
        self.mp_draw = mp.solutions.drawing_utils
        self.hands = None

        # Tracking gesture changes to avoid continuous key repeats
        self.last_gesture = "None"
        self.gesture_cooldown = 0.35  # Cooldown in seconds
        self.last_trigger_time = 0.0
        
        # Swipe history tracking for optional swipes
        self.position_history = []
        self.swipe_window = 0.20
        self.threshold_x = 0.05
        self.threshold_y = 0.05

    def load_configurations(self):
        """Loads latest settings and mappings from database."""
        with self.lock:
            self.settings = get_settings()
            self.mappings = get_mappings(self.active_profile)

    def change_profile(self, profile_name):
        """Changes the active gesture profile and reloads mappings."""
        with self.lock:
            self.active_profile = profile_name
            self.mappings = get_mappings(profile_name)

    def start(self):
        """Starts the background camera and processing thread."""
        with self.lock:
            if self.active:
                return
            self.active = True
            
            # Start session in database
            self.session_id = start_session()
            self.session_start_time = time.time()
            self.total_detections = 0
            self.success_count = 0
            self.fail_count = 0
            self.total_response_time = 0.0
            
            self.load_configurations()
            
            # Instantiate MediaPipe hands with current settings
            self.hands = self.mp_hands.Hands(
                min_detection_confidence=self.settings.get("min_detection_confidence", 0.7),
                min_tracking_confidence=self.settings.get("min_tracking_confidence", 0.7),
                max_num_hands=1
            )
            
            self.thread = threading.Thread(target=self._run_pipeline, daemon=True)
            self.thread.start()

    def stop(self):
        """Stops the camera processing thread and saves the session stats."""
        session_id = None
        duration = 0
        total_g = 0
        avg_acc = 100.0
        avg_resp = 0.0
        
        with self.lock:
            if not self.active:
                return
            self.active = False
            session_id = self.session_id
            if self.session_start_time:
                duration = int(time.time() - self.session_start_time)
            total_g = self.total_detections
            avg_resp = (self.total_response_time / total_g) if total_g > 0 else 0.0
            
            total_attempts = self.success_count + self.fail_count
            if total_attempts > 0:
                avg_acc = (self.success_count / total_attempts) * 100.0
            else:
                avg_acc = 100.0
            
        if self.thread:
            self.thread.join(timeout=1.0)
            self.thread = None
            
        if session_id is not None:
            end_session(session_id, total_g, round(avg_acc, 2), round(avg_resp, 2), duration)

        # Reset states
        self.latest_gesture = "None"
        self.latest_action = "None"
        self.hand_detected = False
        self.fps = 0.0
        self.latency = 0.0

    def get_stats(self):
        """Returns real-time session stats for front-end consumption."""
        with self.lock:
            duration = 0
            if self.active and self.session_start_time:
                duration = int(time.time() - self.session_start_time)
            
            total_attempts = self.success_count + self.fail_count
            acc = 100.0
            if total_attempts > 0:
                acc = (self.success_count / total_attempts) * 100.0
            
            avg_resp = (self.total_response_time / self.total_detections) if self.total_detections > 0 else 0.0
            
            return {
                "active": self.active,
                "gesture": self.latest_gesture,
                "action": self.latest_action,
                "fps": round(self.fps, 1),
                "latency": round(self.latency, 1),
                "hand_detected": self.hand_detected,
                "total_gestures": self.total_detections,
                "accuracy": round(acc, 1),
                "avg_response_time": round(avg_resp, 1),
                "session_time": duration,
                "profile": self.active_profile,
                "success_count": self.success_count,
                "fail_count": self.fail_count
            }

    def _calculate_distance(self, p1, p2):
        """Helper to calculate 2D Euclidean distance between two landmarks."""
        return math.sqrt((p1.x - p2.x)**2 + (p1.y - p2.y)**2)

    def _classify_gesture(self, hand_landmarks, handedness):
        """
        High-fidelity classifier resolving the 6 gestures:
        Fist, Open Palm, Victory Sign, Thumbs Up, One Finger, Two Fingers.
        Includes advanced distance metric thresholding to isolate Victory from Two Fingers.
        """
        # Get coordinates of key finger tips and bases
        # Tips: [4 (thumb), 8 (index), 12 (middle), 16 (ring), 20 (pinky)]
        tips = [4, 8, 12, 16, 20]
        
        # Standard finger open detection (True if tip.y < pip.y)
        index_open = hand_landmarks.landmark[8].y < hand_landmarks.landmark[6].y
        middle_open = hand_landmarks.landmark[12].y < hand_landmarks.landmark[10].y
        ring_open = hand_landmarks.landmark[16].y < hand_landmarks.landmark[14].y
        pinky_open = hand_landmarks.landmark[20].y < hand_landmarks.landmark[18].y
        
        # Thumb open detection based on Left/Right hand orientation
        thumb_open = False
        if handedness == "Left":
            # In flipped camera space, thumb open if tip.x < MCP joint.x (landmark 2)
            thumb_open = hand_landmarks.landmark[4].x < hand_landmarks.landmark[3].x
        else:
            thumb_open = hand_landmarks.landmark[4].x > hand_landmarks.landmark[3].x

        # Count open standard fingers
        open_fingers = [index_open, middle_open, ring_open, pinky_open]
        total_open_fingers = open_fingers.count(True)

        # 1. Fist (all folded)
        if not thumb_open and total_open_fingers == 0:
            return "Fist"

        # 2. Thumbs Up (only thumb extended)
        if thumb_open and total_open_fingers == 0:
            return "Thumbs Up"

        # 3. Open Palm (all extended)
        if thumb_open and total_open_fingers == 4:
            return "Open Palm"

        # 4. One Finger (only index extended)
        if index_open and not middle_open and not ring_open and not pinky_open:
            return "One Finger"

        # 5. Index & Middle open (Could be Victory Sign or Two Fingers Together)
        if index_open and middle_open and not ring_open and not pinky_open:
            # Measure physical scale of the hand
            # Scale is distance between index MCP (5) and pinky MCP (17)
            hand_width = self._calculate_distance(hand_landmarks.landmark[5], hand_landmarks.landmark[17])
            if hand_width == 0:
                hand_width = 0.001
                
            # Measure tip-to-tip distance between index (8) and middle (12)
            tip_distance = self._calculate_distance(hand_landmarks.landmark[8], hand_landmarks.landmark[12])
            
            # Ratio of finger spread
            spread_ratio = tip_distance / hand_width
            
            if spread_ratio > 0.42:
                return "Victory Sign"
            else:
                return "Two Fingers"

        # Catch-all counts if standard gestures don't map precisely
        if total_open_fingers == 5 or (thumb_open and total_open_fingers == 4):
            return "Open Palm"
        elif total_open_fingers == 1:
            return "One Finger"
        elif total_open_fingers == 2:
            return "Two Fingers"
        elif total_open_fingers == 0:
            return "Fist"
            
        return "None"

    def _run_pipeline(self):
        """Main OpenCV + MediaPipe CV Pipeline running in background."""
        camera_idx = self.settings.get("camera_index", 0)
        fps_limit = self.settings.get("fps_limit", 30)
        
        # Open camera. On Windows, CAP_DSHOW ensures fast initialization and compatibility.
        import platform
        if platform.system() == "Windows":
            cap = cv2.VideoCapture(camera_idx, cv2.CAP_DSHOW)
            if not cap.isOpened():
                cap = cv2.VideoCapture(camera_idx)
        else:
            cap = cv2.VideoCapture(camera_idx)
            
        if not cap.isOpened() and camera_idx != 0:
            # Fallback to default if selected camera fails
            if platform.system() == "Windows":
                cap = cv2.VideoCapture(0, cv2.CAP_DSHOW)
            else:
                cap = cv2.VideoCapture(0)
            
        prev_time = time.time()
        
        while True:
            # Check if execution active
            with self.lock:
                if not self.active:
                    break
            
            # Control pipeline frame-rate
            start_loop_time = time.time()
            success, frame = cap.read()
            
            if not success:
                time.sleep(0.01)
                continue
                
            # Mirror the frame horizontally for natural UX
            frame = cv2.flip(frame, 1)
            h, w, c = frame.shape
            
            # Core CV Processing
            rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            
            inference_start = time.time()
            result = self.hands.process(rgb_frame)
            inference_end = time.time()
            
            # Calculate CV latency
            latency_ms = (inference_end - inference_start) * 1000.0
            
            detected_gesture = "None"
            mapped_action = "None"
            hand_in_frame = False
            
            # Draw overlay and classify gesture
            if result.multi_hand_landmarks:
                hand_in_frame = True
                # Process the first hand detected (main controls)
                hand_landmarks = result.multi_hand_landmarks[0]
                handedness = result.multi_handedness[0].classification[0].label
                
                # Draw MediaPipe hand landmark nodes
                self.mp_draw.draw_landmarks(
                    frame, 
                    hand_landmarks, 
                    self.mp_hands.HAND_CONNECTIONS,
                    self.mp_draw.DrawingSpec(color=(0, 255, 0), thickness=2, circle_radius=3),
                    self.mp_draw.DrawingSpec(color=(0, 0, 255), thickness=2)
                )
                
                # Custom High-Fidelity Classification
                detected_gesture = self._classify_gesture(hand_landmarks, handedness)
                
                # Trigger mapped keyboard events on state change + cooldown
                current_time = time.time()
                
                with self.lock:
                    mappings = self.mappings.copy()
                    
                if detected_gesture in mappings:
                    mapping = mappings[detected_gesture]
                    mapped_action = mapping["action"]
                    key = mapping["key"]
                    
                    # Keyboard simulation trigger logic
                    if (detected_gesture != self.last_gesture or (current_time - self.last_trigger_time) > self.gesture_cooldown):
                        if key:
                            # Run keypress in standard background thread to prevent UI block
                            threading.Thread(target=self._simulate_keypress, args=(key,), daemon=True).start()
                            
                        # Logging & stats tracking
                        self.last_trigger_time = current_time
                        self.last_gesture = detected_gesture
                        
                        # Session state logging
                        with self.lock:
                            self.total_detections += 1
                            self.success_count += 1
                            self.total_response_time += latency_ms
                            session_id = self.session_id
                            
                        # Log to persistent SQLite database
                        log_gesture(session_id, detected_gesture, mapped_action, latency_ms, success=1)
                else:
                    if detected_gesture != "None" and detected_gesture != self.last_gesture:
                        # Log failed mappings (unconfigured or invalid)
                        self.last_gesture = detected_gesture
                        with self.lock:
                            self.fail_count += 1
                            session_id = self.session_id
                        log_gesture(session_id, detected_gesture, "Unmapped Action", latency_ms, success=0)

                # Draw elegant on-screen overlay HUD on the camera stream
                # Modern glowing bounding boxes & translucent overlay HUDs
                cv2.rectangle(frame, (10, 10), (280, 100), (20, 20, 20), -1)
                cv2.rectangle(frame, (10, 10), (280, 100), (59, 130, 246), 2) # Neon Blue Border
                
                cv2.putText(frame, f"HAND: {handedness.upper()}", (20, 35), 
                            cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 1, cv2.LINE_AA)
                cv2.putText(frame, f"GESTURE: {detected_gesture.upper()}", (20, 60), 
                            cv2.FONT_HERSHEY_SIMPLEX, 0.6, (16, 185, 129), 2, cv2.LINE_AA) # Green Accent
                cv2.putText(frame, f"ACTION: {mapped_action.upper()}", (20, 85), 
                            cv2.FONT_HERSHEY_SIMPLEX, 0.6, (245, 158, 11), 1, cv2.LINE_AA) # Orange Action
                            
            else:
                self.last_gesture = "None"
                self.position_history.clear()
            
            # FPS Calculation
            curr_time = time.time()
            time_diff = curr_time - prev_time
            fps = 1.0 / time_diff if time_diff > 0 else 0.0
            prev_time = curr_time
            
            # Update state variables
            with self.lock:
                self.latest_gesture = detected_gesture
                self.latest_action = mapped_action
                self.hand_detected = hand_in_frame
                self.fps = fps
                self.latency = latency_ms
                
                # Compress annotated frame to JPG
                ret, buffer = cv2.imencode('.jpg', frame)
                if ret:
                    self.latest_frame = buffer.tobytes()
            
            # Dynamic sleep to respect FPS limit
            elapsed = time.time() - start_loop_time
            sleep_time = max(0.001, (1.0 / fps_limit) - elapsed)
            time.sleep(sleep_time)
            
        cap.release()
        if self.hands:
            self.hands.close()

    def _simulate_keypress(self, key):
        """Performs precise, non-blocking hardware keyboard inputs."""
        try:
            # Special actions
            if key == "left click":
                pyautogui.click()
            elif key == "right click":
                pyautogui.rightClick()
            else:
                pyautogui.press(key)
        except Exception as e:
            print(f"Error simulating keypress '{key}': {e}")

    def generate_mjpeg_stream(self):
        """Yields MJPEG boundary frames for the Flask video streaming feed."""
        while True:
            with self.lock:
                if not self.active:
                    # If engine is stopped, yield a clean placeholder frame or break
                    break
                frame_bytes = self.latest_frame
                
            if frame_bytes is not None:
                yield (b'--frame\r\n'
                       b'Content-Type: image/jpeg\r\n\r\n' + frame_bytes + b'\r\n')
            else:
                # If frame is not ready yet, wait briefly
                time.sleep(0.03)
                
        # Send a black placeholder image when camera is closed
        try:
            placeholder = cv2.imread(os.path.join(os.path.dirname(__file__), "placeholder.jpg"))
            if placeholder is None:
                # Draw a dark gray rectangle if file doesn't exist
                import numpy as np
                placeholder = np.zeros((480, 640, 3), dtype=np.uint8)
                cv2.putText(placeholder, "CAMERA INACTIVE", (180, 240), 
                            cv2.FONT_HERSHEY_SIMPLEX, 1.0, (100, 100, 100), 2, cv2.LINE_AA)
            ret, buffer = cv2.imencode('.jpg', placeholder)
            if ret:
                yield (b'--frame\r\n'
                       b'Content-Type: image/jpeg\r\n\r\n' + buffer.tobytes() + b'\r\n')
        except:
            pass
