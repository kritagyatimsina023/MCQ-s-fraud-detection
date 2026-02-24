import cv2

for i in range(10):
    cap = cv2.VideoCapture(i)
    ok = cap.isOpened()
    print(i, "✅ opened" if ok else "❌")
    if ok:
        ret, frame = cap.read()
        print("   read:", ret, "shape:", None if frame is None else frame.shape)
    cap.release()