// controllers/student.controllers.js
import Quiz from "../models/Quiz.js";
import StudentQuizAttempt from "../models/StudentQuizAttempt.js";

export const listAvailableQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.find({ isPublished: true })
      .sort({ createdAt: -1 })
      .select("title teacher createdAt"); // safe fields only

    return res.json({ success: true, data: { quizzes } });
  } catch (e) {
    return res
      .status(500)
      .json({ success: false, message: "Failed to load quizzes" });
  }
};

export const getQuizForAttempt = async (req, res) => {
  try {
    const { quizId } = req.params;

    const quiz = await Quiz.findById(quizId).select(
      "title questions.question questions.options createdAt",
    ); // IMPORTANT: no correctIndex

    if (!quiz)
      return res
        .status(404)
        .json({ success: false, message: "Quiz not found" });

    return res.json({ success: true, data: { quiz } });
  } catch (e) {
    return res
      .status(500)
      .json({ success: false, message: "Failed to load quiz" });
  }
};

// controllers/student.controllers.js

export const submitQuiz = async (req, res) => {
  try {
    const { quizId } = req.params;
    const { answers, proctoringReport, sessionId } = req.body; // 👈 add

    const quiz = await Quiz.findById(quizId).select("title questions");
    if (!quiz) {
      return res
        .status(404)
        .json({ success: false, message: "Quiz not found" });
    }

    // validate answers
    if (!Array.isArray(answers) || answers.length !== quiz.questions.length) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid answers payload" });
    }

    let score = 0;
    const correctness = [];

    const results = quiz.questions.map((q, i) => {
      const isCorrect = answers[i] === q.correctIndex;
      correctness.push(isCorrect);
      if (isCorrect) score += 1;

      return {
        question: q.question,
        options: q.options,
        correctIndex: q.correctIndex,
        selectedIndex: answers[i],
        isCorrect,
      };
    });

    const total = quiz.questions.length;

    // ✅ save attempt + proctoring status
    const attempt = await StudentQuizAttempt.create({
      student: req.user._id,
      quiz: quiz._id,
      answers,
      correctness,
      score,
      total,
      status: "submitted",

      // 👇 save cheating status here
      proctoring: proctoringReport
        ? {
            sessionId: sessionId || proctoringReport.session_id,
            result: proctoringReport.result,
            failed: proctoringReport.failed,
            riskScore: proctoringReport.risk_score,
            violations: proctoringReport.violations,
            total_duration_sec: proctoringReport.total_duration_sec,
          }
        : undefined,
    });

    return res.json({
      success: true,
      data: {
        attemptId: attempt._id,
        quizId,
        title: quiz.title,
        total,
        score,
        results,
        proctoring: attempt.proctoring || null, // optional return
      },
    });
  } catch (e) {
    if (e?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already submitted this quiz.",
      });
    }
    return res
      .status(500)
      .json({ success: false, message: "Failed to submit quiz" });
  }
};

export const myAttempts = async (req, res) => {
  try {
    const attempts = await StudentQuizAttempt.find({ student: req.user._id })
      .populate("quiz", "title createdAt")
      .sort({ createdAt: -1 });

    return res.json({ success: true, data: { attempts } });
  } catch (e) {
    return res
      .status(500)
      .json({ success: false, message: "Failed to load attempts" });
  }
};
// controllers/student.controllers.js
// import StudentQuizAttempt from "../models/StudentQuizAttempt.js";

export const getMyMcqAttempts = async (req, res) => {
  try {
    const attempts = await StudentQuizAttempt.find({ student: req.user._id })
      .populate("quiz", "title createdAt") // title = chapter name
      .sort({ createdAt: -1 });

    const rows = attempts.map((a) => ({
      attemptId: a._id,
      quizId: a.quiz?._id,
      chapter: a.quiz?.title || "Untitled",
      score: a.score,
      total: a.total,
      submittedAt: a.createdAt,
    }));

    return res.json({ success: true, data: { attempts: rows } });
  } catch (e) {
    return res
      .status(500)
      .json({ success: false, message: "Failed to load attempts" });
  }
};
