import cv2
import platform
import sys

def run_diagnostics():
    print("==================================================")
    print("      WEBCAM HARDWARE DIAGNOSTIC REPORT           ")
    print("==================================================")
    print(f"OS: {platform.system()} {platform.release()}")
    print(f"Python version: {sys.version}")
    print(f"OpenCV version: {cv2.__version__}")
    print("==================================================\n")

    backends = []
    if platform.system() == "Windows":
        backends = [("DirectShow (CAP_DSHOW)", cv2.CAP_DSHOW), ("MSMF", cv2.CAP_MSMF), ("Standard/Default", None)]
    else:
        backends = [("Standard/Default", None)]

    working_cameras = []

    for name, backend in backends:
        print(f"Testing Backend: {name}")
        for idx in range(4):
            try:
                if backend is not None:
                    cap = cv2.VideoCapture(idx, backend)
                else:
                    cap = cv2.VideoCapture(idx)
                
                if cap.isOpened():
                    # Attempt to read a frame
                    ret, frame = cap.read()
                    if ret:
                        h, w, c = frame.shape
                        print(f"  [+] Camera INDEX {idx} is operational! Frame captured: {w}x{h} ({c} channels)")
                        working_cameras.append((idx, name))
                    else:
                        print(f"  [-] Camera INDEX {idx} opened but FAILED to read frame (image blank or locked).")
                    cap.release()
                else:
                    # Silent ignore if closed
                    pass
            except Exception as e:
                print(f"  [!] Camera INDEX {idx} error: {e}")
        print()

    print("==================================================")
    print("               DIAGNOSTIC SUMMARY                 ")
    print("==================================================")
    if working_cameras:
        print(f"[SUCCESS] Found {len(working_cameras)} working camera configuration(s):")
        for idx, backend_name in working_cameras:
            print(f"  -> Index {idx} using {backend_name}")
        print("\nACTION: Set your camera index in the app to match one of the working indices.")
    else:
        print("[FAILURE] No webcams were successfully opened or captured.")
        print("\nPOSSIBLE SOLUTIONS:")
        print("  1. Ensure your webcam is physically plugged in.")
        print("  2. Check Windows Settings -> Privacy & Security -> Camera.")
        print("     Make sure 'Camera access' is ON and 'Let desktop apps access your camera' is ON.")
        print("  3. Make sure Zoom, MS Teams, Discord, OBS, or another browser tab is NOT using your camera.")
    print("==================================================")

if __name__ == "__main__":
    run_diagnostics()
