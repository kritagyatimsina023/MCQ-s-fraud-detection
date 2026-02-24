import Quiz from "../models/Quiz.js";
import StudentQuizAttempt from "../models/StudentQuizAttempt.js";

export const createQuiz = async (req, res) => {
  try {
    const { title, mcqs, roomId } = req.body;

    if (!title?.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Title required" });
    }
    if (!Array.isArray(mcqs) || mcqs.length === 0) {
      return res.status(400).json({ success: false, message: "MCQs required" });
    }
    for (const q of mcqs) {
      if (!q.question?.trim()) {
        return res
          .status(400)
          .json({ success: false, message: "Each question is required" });
      }
      if (
        !Array.isArray(q.options) ||
        q.options.length !== 4 ||
        q.options.some((o) => !o?.trim())
      ) {
        return res.status(400).json({
          success: false,
          message: "Each question must have 4 non-empty options",
        });
      }
      if (
        typeof q.correctIndex !== "number" ||
        q.correctIndex < 0 ||
        q.correctIndex > 3
      ) {
        return res
          .status(400)
          .json({ success: false, message: "correctIndex must be 0-3" });
      }
    }

    const quiz = await Quiz.create({
      teacher: req.user._id,
      title,
      questions: mcqs,
      room: roomId || undefined,
    });

    return res.status(201).json({
      success: true,
      message: "Quiz saved",
      data: {
        quizId: quiz._id,
        title: quiz.title,
        totalQuestions: quiz.questions.length,
      },
    });
  } catch (err) {
    console.error("createQuiz error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};
// controllers/teacher.controllers.js

export const getTeacherMcqReports = async (req, res) => {
  try {
    const attempts = await StudentQuizAttempt.find()
      .populate({
        path: "quiz",
        select: "title teacher createdAt",
        match: { teacher: req.user._id }, // ✅ filter here
      })
      .populate("student", "fullName email")
      .sort({ createdAt: -1 });

    // because populate+match makes non-matching quiz = null
    const myAttempts = attempts.filter((a) => a.quiz);

    const reports = myAttempts.map((a) => ({
      attemptId: a._id,
      quizId: a.quiz?._id,
      chapter: a.quiz?.title || "Untitled",
      studentName: a.student?.fullName || "Unknown",
      studentEmail: a.student?.email || "-",
      score: a.score,
      total: a.total,
      submittedAt: a.createdAt,
      proctoringResult: a.proctoring?.result || "N/A",
      riskScore: a.proctoring?.riskScore ?? null,
      failed: a.proctoring?.failed ?? null,
    }));

    return res.json({ success: true, data: { reports } });
  } catch (e) {
    console.log(e);
    return res
      .status(500)
      .json({ success: false, message: "Failed to load reports" });
  }
};
