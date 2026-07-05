import cv2
import mediapipe as mp
import pyautogui
import time

# Set PyAutoGUI configurations for maximum gaming responsiveness
pyautogui.PAUSE = 0.0
pyautogui.FAILSAFE = False

mp_hands = mp.solutions.hands
hands = mp_hands.Hands(
    min_detection_confidence=0.7,
    min_tracking_confidence=0.7
)

mp_draw = mp.solutions.drawing_utils

# Track gesture states and hand movement history
last_total = -1
position_history = []  # Time-based history storing (x, y, timestamp)
last_trigger_time = 0.0

# Swipe settings
swipe_time_window = 0.20  # Measure displacement over exactly 200ms
cooldown_duration = 0.30  # Cooldown in seconds to prevent duplicate keystrokes
threshold_x = 0.05        # 5% of screen width (highly responsive)
threshold_y = 0.05        # 5% of screen height

# Swipe animation/visual display state
current_swipe_action = ""
swipe_display_until = 0.0

# Game Profile Selection Menu
print("==================================================")
print("     GESTURE-CONTROLLED GAMING INTERFACE v4.0     ")
print("==================================================")
print("Select your Game Profile:")
print("  [1] Chrome Dino / Static Controls:")
print("       - 1 Finger  => Jump [space]")
print("       - 2 Fingers => Duck [down arrow]")
print("       - 5 Fingers => Pause [p]")
print("  [2] Subway Surfers / Temple Run (High-Precision Swipes):")
print("       - Swipe LEFT (physically left)  => Move Left [left arrow]")
print("       - Swipe RIGHT (physically right) => Move Right [right arrow]")
print("       - Swipe UP (physically up)       => Jump [up arrow]")
print("       - Swipe DOWN (physically down)   => Duck/Roll [down arrow]")
print("       - Open Palm                      => Hoverboard [space]")
print("  [3] Custom WASD Swipe Controls:")
print("       - Swipe UP/DOWN/LEFT/RIGHT => W / S / A / D")
print("       - Open Palm   => Action [space]")
print("==================================================")

profile = "1"
try:
    choice = input("Enter choice (1, 2, or 3) [Default is 1]: ").strip()
    if choice in ["1", "2", "3"]:
        profile = choice
except Exception:
    pass

print(f"\n[+] Profile {profile} selected! Launching camera window...")

# Define static gesture-to-key mappings for Profile 1
gestures = {
    1: {"key": "space", "label": "JUMP"},
    2: {"key": "down", "label": "DUCK"},
    5: {"key": "p", "label": "PAUSE"}
}

cap = cv2.VideoCapture(0)

while True:
    success, frame = cap.read()

    if not success:
        break

    # Flip the frame horizontally to create a natural mirror view
    frame = cv2.flip(frame, 1)

    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

    result = hands.process(rgb)

    if result.multi_hand_landmarks:
        for idx, hand_landmarks in enumerate(result.multi_hand_landmarks):
            mp_draw.draw_landmarks(
                frame,
                hand_landmarks,
                mp_hands.HAND_CONNECTIONS
            )

            tips = [4, 8, 12, 16, 20]
            fingers = []

            # Get handedness classification ("Left" or "Right")
            handedness = result.multi_handedness[idx].classification[0].label

            # Thumb detection logic optimized for Left vs Right hand orientation
            if handedness == "Left":
                if hand_landmarks.landmark[tips[0]].x < hand_landmarks.landmark[tips[0]-1].x:
                    fingers.append(1)
                else:
                    fingers.append(0)
            else:
                if hand_landmarks.landmark[tips[0]].x > hand_landmarks.landmark[tips[0]-1].x:
                    fingers.append(1)
                else:
                    fingers.append(0)

            # Detect standard fingers (Index, Middle, Ring, Pinky)
            for tip in tips[1:]:
                if hand_landmarks.landmark[tip].y < hand_landmarks.landmark[tip-2].y:
                    fingers.append(1)
                else:
                    fingers.append(0)

            total = fingers.count(1)

            # --- DYNAMIC SWIPE DETECTION (For Profiles 2 & 3) ---
            if profile in ["2", "3"]:
                # Track Middle Finger MCP (landmark 9) as the stable center of the hand
                hand_center_x = hand_landmarks.landmark[9].x
                hand_center_y = hand_landmarks.landmark[9].y
                current_time = time.time()
                
                # Store coordinates with current timestamp
                position_history.append((hand_center_x, hand_center_y, current_time))

                # Remove points older than the time window (e.g. 200ms)
                position_history = [p for p in position_history if current_time - p[2] <= swipe_time_window]

                # We need at least two points to detect swipe vector
                if len(position_history) > 1:
                    old_x, old_y, old_time = position_history[0]
                    dx = hand_center_x - old_x
                    dy = hand_center_y - old_y

                    if current_time - last_trigger_time > cooldown_duration:
                        # Determine if motion is primarily horizontal or vertical
                        if abs(dx) > abs(dy):
                            # Horizontal swipes (Note: mirrored screen reverses X coordinate displacement!)
                            if dx > threshold_x:
                                # Physical Left Swipe (hand moves towards the right side of the screen)
                                key_to_press = "left" if profile == "2" else "a"
                                pyautogui.press(key_to_press)
                                current_swipe_action = "<< SWIPE LEFT <<"
                                swipe_display_until = current_time + 0.4
                                last_trigger_time = current_time
                                position_history.clear()
                            elif dx < -threshold_x:
                                # Physical Right Swipe (hand moves towards the left side of the screen)
                                key_to_press = "right" if profile == "2" else "d"
                                pyautogui.press(key_to_press)
                                current_swipe_action = ">> SWIPE RIGHT >>"
                                swipe_display_until = current_time + 0.4
                                last_trigger_time = current_time
                                position_history.clear()
                        else:
                            # Vertical swipes (Standard Y coordinate orientation)
                            if dy < -threshold_y:
                                # Swipe UP (Jump)
                                key_to_press = "up" if profile == "2" else "w"
                                pyautogui.press(key_to_press)
                                current_swipe_action = "^^ SWIPE UP (JUMP) ^^"
                                swipe_display_until = current_time + 0.4
                                last_trigger_time = current_time
                                position_history.clear()
                            elif dy > threshold_y:
                                # Swipe DOWN (Duck/Roll)
                                key_to_press = "down" if profile == "2" else "s"
                                pyautogui.press(key_to_press)
                                current_swipe_action = "vv SWIPE DOWN (ROLL) vv"
                                swipe_display_until = current_time + 0.4
                                last_trigger_time = current_time
                                position_history.clear()

            # Display the hand label and finger count on the frame
            cv2.putText(
                frame,
                f'{handedness} Hand',
                (20, 45),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.8,
                (0, 255, 0),
                2
            )
            cv2.putText(
                frame,
                f'Fingers: {total}',
                (20, 80),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.8,
                (0, 255, 0),
                2
            )

            # --- KEY TRIGGER LOGIC ---
            if profile in ["2", "3"]:
                # Open Palm (5 fingers) triggers Hoverboard / Action
                if total == 5 and last_total != 5:
                    pyautogui.press("space")
                    current_swipe_action = "== HOVERBOARD / SPACE =="
                    swipe_display_until = time.time() + 0.4
                    last_total = 5
                elif total != 5:
                    last_total = total
            else:
                # Profile 1: Static finger-count trigger
                if total != last_total:
                    if total in gestures:
                        pyautogui.press(gestures[total]["key"])
                        current_swipe_action = gestures[total]["label"]
                        swipe_display_until = time.time() + 0.4
                    last_total = total
    else:
        # Reset tracking states when no hands are in the camera view
        last_total = -1
        position_history.clear()

    # Draw the colorful swipe detection banner in the center of the frame
    if time.time() < swipe_display_until:
        cv2.putText(frame, current_swipe_action, (80, 240),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.9,
                    (255, 255, 0), 3)  # Bright cyan in BGR

    cv2.imshow("Gesture Gaming Interface", frame)

    if cv2.waitKey(1) & 0xFF == 27:
        break

cap.release()
cv2.destroyAllWindows()