// // pages/McqTest.jsx
// import React, { useEffect, useMemo, useRef, useState } from "react";
// import { useParams } from "react-router-dom";
// import { useNavigate } from "react-router-dom";

// const McqTest = () => {
//   const { quizId } = useParams();
//   const [quiz, setQuiz] = useState(null);
//   const [answers, setAnswers] = useState([]); // selectedIndex per question
//   const [loading, setLoading] = useState(true);
//   const [submitting, setSubmitting] = useState(false);
//   const [result, setResult] = useState(null); // backend result with correct answers
//   const [error, setError] = useState(null);
//   const navigate = useNavigate();

//   // webcam
//   const videoRef = useRef(null);
//   const streamRef = useRef(null);
//   const sessionIdRef = useRef(null);
//   const frameTimerRef = useRef(null);

//   useEffect(() => {
//     (async () => {
//       try {
//         setError(null);
//         setLoading(true);
//         const res = await fetch(
//           `http://localhost:3000/api/student/quizzes/${quizId}`,
//           {
//             credentials: "include",
//           },
//         );
//         const data = await res.json();
//         if (!res.ok) throw new Error(data.message || "Failed to load quiz");
//         setQuiz(data.data.quiz);

//         const n = data.data.quiz.questions.length;
//         setAnswers(Array(n).fill(null));
//       } catch (e) {
//         setError(e.message);
//       } finally {
//         setLoading(false);
//       }
//     })();
//   }, [quizId]);

//   const startProctoring = async () => {
//     try {
//       // 1) start server session
//       const sRes = await fetch("http://127.0.0.1:8000/session/start", {
//         method: "POST",
//       });
//       if (!sRes.ok) throw new Error("Failed to start proctoring session");
//       const sData = await sRes.json();
//       sessionIdRef.current = sData.session_id;

//       // 2) start camera
//       const stream = await navigator.mediaDevices.getUserMedia({
//         video: { facingMode: "user" }, // ✅ helps on phones/safari
//         audio: false,
//       });

//       streamRef.current = stream;

//       if (videoRef.current) {
//         videoRef.current.srcObject = stream;

//         // ✅ IMPORTANT (Safari): force play
//         await videoRef.current.play().catch(() => {});
//       }

//       // 3) send frames every 100ms (~10fps)
//       frameTimerRef.current = setInterval(async () => {
//         try {
//           if (!videoRef.current || !sessionIdRef.current) return;
//           if (videoRef.current.readyState < 2) return; // ✅ wait until video has data

//           const canvas = document.createElement("canvas");
//           canvas.width = videoRef.current.videoWidth || 640;
//           canvas.height = videoRef.current.videoHeight || 480;

//           const ctx = canvas.getContext("2d");
//           ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);

//           const blob = await new Promise((resolve) =>
//             canvas.toBlob(resolve, "image/jpeg", 0.7),
//           );
//           if (!blob) return;

//           const fd = new FormData();
//           fd.append("file", blob, "frame.jpg");

//           await fetch(
//             `http://127.0.0.1:8000/session/frame?session_id=${sessionIdRef.current}`,
//             { method: "POST", body: fd },
//           );
//         } catch (e) {
//           console.log("frame send failed", e);
//         }
//       }, 150); // ✅ 150ms is safer than 100ms
//     } catch (e) {
//       console.error("startProctoring failed:", e);
//       setError(e.message || "Camera/proctoring failed to start");
//     }
//   };

//   // const startProctoring = async () => {
//   //   // 1) start server session
//   //   const sRes = await fetch("http://127.0.0.1:8000/session/start", {
//   //     method: "POST",
//   //   });
//   //   const sData = await sRes.json();
//   //   sessionIdRef.current = sData.session_id;

//   //   // 2) start camera
//   //   const stream = await navigator.mediaDevices.getUserMedia({
//   //     video: true,
//   //     audio: false,
//   //   });
//   //   streamRef.current = stream;
//   //   if (videoRef.current) videoRef.current.srcObject = stream;

//   //   // 3) send frames every 100ms (~10fps)
//   //   frameTimerRef.current = setInterval(async () => {
//   //     try {
//   //       if (!videoRef.current || !sessionIdRef.current) return;

//   //       // capture frame to blob
//   //       const canvas = document.createElement("canvas");
//   //       canvas.width = videoRef.current.videoWidth || 640;
//   //       canvas.height = videoRef.current.videoHeight || 480;
//   //       const ctx = canvas.getContext("2d");
//   //       ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);

//   //       const blob = await new Promise((resolve) =>
//   //         canvas.toBlob(resolve, "image/jpeg", 0.7),
//   //       );
//   //       if (!blob) return;

//   //       const fd = new FormData();
//   //       fd.append("file", blob, "frame.jpg");

//   //       await fetch(
//   //         `http://127.0.0.1:8000/session/frame?session_id=${sessionIdRef.current}`,
//   //         {
//   //           method: "POST",
//   //           body: fd,
//   //         },
//   //       );
//   //     } catch (e) {
//   //       // ignore frame errors; don't break test
//   //       console.log("frame send failed", e);
//   //     }
//   //   }, 100);
//   // };

//   // start webcam (preview only)
//   // useEffect(() => {
//   //   const startCam = async () => {
//   //     try {
//   //       const stream = await navigator.mediaDevices.getUserMedia({
//   //         video: true,
//   //         audio: false,
//   //       });
//   //       streamRef.current = stream;
//   //       if (videoRef.current) videoRef.current.srcObject = stream;
//   //     } catch (e) {
//   //       // not fatal
//   //       console.warn("Camera blocked/unavailable:", e);
//   //     }
//   //   };
//   //   startCam();

//   //   return () => {
//   //     if (streamRef.current) {
//   //       streamRef.current.getTracks().forEach((t) => t.stop());
//   //     }
//   //   };
//   // }, []);
//   const canSubmit = useMemo(() => {
//     if (!quiz) return false;
//     if (result) return false;
//     return answers.every((a) => a !== null);
//   }, [quiz, answers, result]);

//   const stopCamera = () => {
//     if (streamRef.current) {
//       streamRef.current.getTracks().forEach((t) => t.stop());
//       streamRef.current = null;
//     }
//     if (videoRef.current) videoRef.current.srcObject = null;
//   };

//   const submit = async () => {
//     try {
//       setSubmitting(true);
//       setError(null);
//       // ✅ 1) stop sending frames FIRST (so interval doesn't run again)
//       if (frameTimerRef.current) {
//         clearInterval(frameTimerRef.current);
//         frameTimerRef.current = null;
//       }

//       // ✅ 2) stop camera immediately
//       stopCamera();

//       let proctoringReport = null;
//       if (sessionIdRef.current) {
//         const endRes = await fetch(
//           `http://127.0.0.1:8000/session/end?session_id=${sessionIdRef.current}`,
//           { method: "POST" },
//         );
//         proctoringReport = await endRes.json();
//       }

//       const res = await fetch(
//         `http://localhost:3000/api/student/quizzes/${quizId}/submit`,
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           credentials: "include",
//           body: JSON.stringify({
//             answers,
//             proctoringReport,
//             sessionId: sessionIdRef.current,
//           }),
//         },
//       );

//       const data = await res.json();
//       if (!res.ok) throw new Error(data.message || "Submit failed");

//       setResult(data.data);

//       // optional: clear session
//       sessionIdRef.current = null;
//     } catch (e) {
//       setError(e.message);
//     } finally {
//       setSubmitting(false);
//     }
//   };
//   useEffect(() => {
//     if (!quiz) return;
//     startProctoring();

//     return () => {
//       if (frameTimerRef.current) clearInterval(frameTimerRef.current);
//       stopCamera();
//     };
//   }, [quiz]);

//   if (loading)
//     return <div style={{ color: "white", padding: 40 }}>Loading test...</div>;
//   if (error)
//     return <div style={{ color: "white", padding: 40 }}>Error: {error}</div>;
//   if (!quiz)
//     return <div style={{ color: "white", padding: 40 }}>Quiz not found</div>;

//   return (
//     <div
//       style={{
//         minHeight: "100vh",
//         padding: "90px 2rem 60px",
//         color: "white",
//         maxWidth: 900,
//         margin: "0 auto",
//       }}
//     >
//       <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 14 }}>
//         {quiz.title}
//       </h1>

//       {/* webcam preview */}
//       <div
//         style={{
//           marginBottom: 20,
//           display: "flex",
//           gap: 16,
//           alignItems: "center",
//         }}
//       >
//         <div
//           style={{
//             width: 240,
//             borderRadius: 12,
//             overflow: "hidden",
//             border: "1px solid rgba(255,255,255,0.12)",
//           }}
//         >
//           <video
//             ref={videoRef}
//             autoPlay
//             playsInline
//             muted
//             style={{ width: "100%", display: "block" }}
//           />
//         </div>
//         <div style={{ fontSize: 13, color: "rgba(255,255,255,0.6)" }}>
//           Camera preview is ON (later you’ll connect fraud detection).
//         </div>
//       </div>

//       {/* score */}
//       {result && (
//         <div
//           style={{
//             marginBottom: 20,
//             padding: 14,
//             borderRadius: 12,
//             background: "rgba(34,197,94,0.12)",
//             border: "1px solid rgba(34,197,94,0.25)",
//           }}
//         >
//           <div style={{ fontWeight: 800, fontSize: 16 }}>
//             Score: {result.score} / {result.total}
//           </div>
//           <div style={{ fontSize: 13, color: "rgba(255,255,255,0.75)" }}>
//             Each question = 1 mark
//           </div>
//         </div>
//       )}

//       {/* questions */}
//       <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
//         {(result?.results || quiz.questions).map((q, idx) => {
//           const isReviewed = !!result;
//           const selected = isReviewed ? q.selectedIndex : answers[idx];
//           const correctIndex = isReviewed ? q.correctIndex : null;

//           return (
//             <div
//               key={idx}
//               style={{
//                 padding: 16,
//                 borderRadius: 14,
//                 background: "rgba(255,255,255,0.04)",
//                 border: "1px solid rgba(255,255,255,0.10)",
//               }}
//             >
//               <div style={{ fontWeight: 800, marginBottom: 10 }}>
//                 {idx + 1}. {q.question}
//               </div>

//               <div style={{ display: "grid", gap: 10 }}>
//                 {q.options.map((opt, optIdx) => {
//                   const chosen = selected === optIdx;
//                   const correct = isReviewed && correctIndex === optIdx;
//                   const wrongChosen = isReviewed && chosen && !correct;

//                   return (
//                     <label
//                       key={optIdx}
//                       style={{
//                         display: "flex",
//                         gap: 10,
//                         alignItems: "center",
//                         padding: "10px 12px",
//                         borderRadius: 12,
//                         cursor: isReviewed ? "default" : "pointer",
//                         border: correct
//                           ? "1px solid rgba(34,197,94,0.55)"
//                           : wrongChosen
//                             ? "1px solid rgba(239,68,68,0.55)"
//                             : "1px solid rgba(255,255,255,0.12)",
//                         background: correct
//                           ? "rgba(34,197,94,0.12)"
//                           : wrongChosen
//                             ? "rgba(239,68,68,0.12)"
//                             : "rgba(0,0,0,0.15)",
//                       }}
//                     >
//                       <input
//                         type="radio"
//                         name={`q-${idx}`}
//                         disabled={isReviewed}
//                         checked={chosen}
//                         onChange={() => {
//                           setAnswers((prev) => {
//                             const next = [...prev];
//                             next[idx] = optIdx;
//                             return next;
//                           });
//                         }}
//                       />
//                       <span style={{ flex: 1 }}>{opt}</span>
//                       {isReviewed && correct && <span>✅</span>}
//                       {isReviewed && wrongChosen && <span>❌</span>}
//                     </label>
//                   );
//                 })}
//               </div>
//             </div>
//           );
//         })}
//       </div>

//       {/* submit */}
//       {!result && (
//         <button
//           onClick={submit}
//           disabled={!canSubmit || submitting}
//           style={{
//             marginTop: 22,
//             width: "100%",
//             padding: "14px 16px",
//             borderRadius: 14,
//             fontWeight: 800,
//             background: "linear-gradient(135deg, #1d4ed8, #3b82f6)",
//             opacity: !canSubmit || submitting ? 0.65 : 1,
//             cursor: !canSubmit || submitting ? "not-allowed" : "pointer",
//             border: "none",
//           }}
//         >
//           {submitting ? "Submitting..." : "Submit Test"}
//         </button>
//       )}
//       {result && (
//         <div className="mt-6 flex gap-3">
//           <button
//             type="button"
//             onClick={() => navigate("/dashboard")}
//             className="px-4 py-2 rounded-xl text-sm font-semibold text-white"
//             style={{ background: "linear-gradient(135deg,#1d4ed8,#3b82f6)" }}
//           >
//             Back to Dashboard
//           </button>
//         </div>
//       )}
//     </div>
//   );
// };

// export default McqTest;

// pages/McqTest.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

const API_BASE = "http://127.0.0.1:8000";

const McqTest = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // webcam + proctoring refs
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const sessionIdRef = useRef(null);

  // ✅ prevents overlapping frame uploads (fixes timeouts/freezes)
  const sendingRef = useRef(false);

  // ---------------------------
  // Fetch quiz
  // ---------------------------
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        setError(null);
        setLoading(true);

        const res = await fetch(
          `http://localhost:3000/api/student/quizzes/${quizId}`,
          { credentials: "include" },
        );
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load quiz");

        if (cancelled) return;

        setQuiz(data.data.quiz);
        const n = data.data.quiz.questions.length;
        setAnswers(Array(n).fill(null));
      } catch (e) {
        if (!cancelled) setError(e.message || "Failed to load quiz");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [quizId]);

  // ---------------------------
  // Helpers: stop camera + stop sending
  // ---------------------------
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  const stopSendingFrames = () => {
    sendingRef.current = false;
  };

  const startSendingFrames = () => {
    if (sendingRef.current) return;
    sendingRef.current = true;

    const loop = async () => {
      if (!sendingRef.current) return;

      try {
        if (!videoRef.current || !sessionIdRef.current) return;
        if (videoRef.current.readyState < 2) return; // wait for video data

        const canvas = document.createElement("canvas");
        canvas.width = videoRef.current.videoWidth || 640;
        canvas.height = videoRef.current.videoHeight || 480;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);

        const blob = await new Promise((resolve) =>
          canvas.toBlob(resolve, "image/jpeg", 0.7),
        );
        if (!blob) return;

        const fd = new FormData();
        fd.append("file", blob, "frame.jpg");

        // NOTE: no credentials needed for fastapi in your current setup
        await fetch(
          `${API_BASE}/session/frame?session_id=${sessionIdRef.current}`,
          {
            method: "POST",
            body: fd,
          },
        );
      } catch (e) {
        console.log("frame send failed", e);
      } finally {
        if (sendingRef.current) setTimeout(loop, 250); // 4 fps (safe)
      }
    };

    loop();
  };

  // ---------------------------
  // Start proctoring (session + camera + frame loop)
  // ---------------------------
  const startProctoring = async () => {
    try {
      setError(null);

      // 1) Start FastAPI session
      const sRes = await fetch(`${API_BASE}/session/start`, { method: "POST" });
      if (!sRes.ok) throw new Error("Failed to start proctoring session");
      const sData = await sRes.json();
      sessionIdRef.current = sData.session_id;

      // 2) Start camera
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;

        // Safari sometimes needs explicit play()
        await videoRef.current.play().catch(() => {});
      }

      // 3) Start safe frame loop
      startSendingFrames();
    } catch (e) {
      console.error("startProctoring failed:", e);
      setError(e.message || "Camera/proctoring failed to start");
      // cleanup if partial start happened
      stopSendingFrames();
      stopCamera();
      sessionIdRef.current = null;
    }
  };

  // Auto-start proctoring once quiz loads
  useEffect(() => {
    if (!quiz) return;

    startProctoring();

    return () => {
      stopSendingFrames();
      stopCamera();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quiz]);

  // ---------------------------
  // Submit
  // ---------------------------
  const submit = async () => {
    try {
      setSubmitting(true);
      setError(null);

      // ✅ stop uploads FIRST
      stopSendingFrames();
      // ✅ then stop camera
      stopCamera();

      // ✅ end python session
      let proctoringReport = null;
      if (sessionIdRef.current) {
        const endRes = await fetch(
          `${API_BASE}/session/end?session_id=${sessionIdRef.current}`,
          { method: "POST" },
        );
        proctoringReport = await endRes.json();
      }

      // ✅ submit to node backend
      const res = await fetch(
        `http://localhost:3000/api/student/quizzes/${quizId}/submit`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            answers,
            proctoringReport,
            sessionId: sessionIdRef.current,
          }),
        },
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Submit failed");

      setResult(data.data);
      sessionIdRef.current = null;
    } catch (e) {
      setError(e.message || "Submit failed");
    } finally {
      setSubmitting(false);
    }
  };

  // ---------------------------
  // UI helpers
  // ---------------------------
  const canSubmit = useMemo(() => {
    if (!quiz) return false;
    if (result) return false;
    return answers.every((a) => a !== null);
  }, [quiz, answers, result]);

  // ---------------------------
  // Render
  // ---------------------------
  if (loading)
    return <div style={{ color: "white", padding: 40 }}>Loading test...</div>;
  if (error)
    return <div style={{ color: "white", padding: 40 }}>Error: {error}</div>;
  if (!quiz)
    return <div style={{ color: "white", padding: 40 }}>Quiz not found</div>;

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "90px 2rem 60px",
        color: "white",
        maxWidth: 900,
        margin: "0 auto",
      }}
    >
      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 14 }}>
        {quiz.title}
      </h1>

      {/* webcam preview */}
      <div
        style={{
          marginBottom: 20,
          display: "flex",
          gap: 16,
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: 240,
            borderRadius: 12,
            overflow: "hidden",
            border: "1px solid rgba(255,255,255,0.12)",
          }}
        >
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            style={{ width: "100%", display: "block" }}
          />
        </div>
        <div style={{ fontSize: 13, color: "rgba(255,255,255,0.6)" }}>
          Camera preview is ON (proctoring running).
        </div>
      </div>

      {/* score */}
      {result && (
        <div
          style={{
            marginBottom: 20,
            padding: 14,
            borderRadius: 12,
            background: "rgba(34,197,94,0.12)",
            border: "1px solid rgba(34,197,94,0.25)",
          }}
        >
          <div style={{ fontWeight: 800, fontSize: 16 }}>
            Score: {result.score} / {result.total}
          </div>
          <div style={{ fontSize: 13, color: "rgba(255,255,255,0.75)" }}>
            Each question = 1 mark
          </div>
        </div>
      )}

      {/* questions */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {(result?.results || quiz.questions).map((q, idx) => {
          const isReviewed = !!result;
          const selected = isReviewed ? q.selectedIndex : answers[idx];
          const correctIndex = isReviewed ? q.correctIndex : null;

          return (
            <div
              key={idx}
              style={{
                padding: 16,
                borderRadius: 14,
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.10)",
              }}
            >
              <div style={{ fontWeight: 800, marginBottom: 10 }}>
                {idx + 1}. {q.question}
              </div>

              <div style={{ display: "grid", gap: 10 }}>
                {q.options.map((opt, optIdx) => {
                  const chosen = selected === optIdx;
                  const correct = isReviewed && correctIndex === optIdx;
                  const wrongChosen = isReviewed && chosen && !correct;

                  return (
                    <label
                      key={optIdx}
                      style={{
                        display: "flex",
                        gap: 10,
                        alignItems: "center",
                        padding: "10px 12px",
                        borderRadius: 12,
                        cursor: isReviewed ? "default" : "pointer",
                        border: correct
                          ? "1px solid rgba(34,197,94,0.55)"
                          : wrongChosen
                            ? "1px solid rgba(239,68,68,0.55)"
                            : "1px solid rgba(255,255,255,0.12)",
                        background: correct
                          ? "rgba(34,197,94,0.12)"
                          : wrongChosen
                            ? "rgba(239,68,68,0.12)"
                            : "rgba(0,0,0,0.15)",
                      }}
                    >
                      <input
                        type="radio"
                        name={`q-${idx}`}
                        disabled={isReviewed}
                        checked={chosen}
                        onChange={() => {
                          setAnswers((prev) => {
                            const next = [...prev];
                            next[idx] = optIdx;
                            return next;
                          });
                        }}
                      />
                      <span style={{ flex: 1 }}>{opt}</span>
                      {isReviewed && correct && <span>✅</span>}
                      {isReviewed && wrongChosen && <span>❌</span>}
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* submit */}
      {!result && (
        <button
          onClick={submit}
          disabled={!canSubmit || submitting}
          style={{
            marginTop: 22,
            width: "100%",
            padding: "14px 16px",
            borderRadius: 14,
            fontWeight: 800,
            background: "linear-gradient(135deg, #1d4ed8, #3b82f6)",
            opacity: !canSubmit || submitting ? 0.65 : 1,
            cursor: !canSubmit || submitting ? "not-allowed" : "pointer",
            border: "none",
          }}
        >
          {submitting ? "Submitting..." : "Submit Test"}
        </button>
      )}

      {result && (
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            style={{
              padding: "10px 14px",
              borderRadius: 12,
              fontWeight: 800,
              background: "linear-gradient(135deg,#1d4ed8,#3b82f6)",
              border: "none",
              color: "white",
              cursor: "pointer",
            }}
          >
            Back to Dashboard
          </button>
        </div>
      )}
    </div>
  );
};

export default McqTest;
