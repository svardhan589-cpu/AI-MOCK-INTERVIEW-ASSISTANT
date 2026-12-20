
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// ========================================
// WAIT HELPER
// ========================================

const wait = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

// ========================================
// EXTRACT HTTP STATUS FROM GEMINI ERROR
// ========================================

const getErrorStatus = (error) => {
  const status = error.status || error.code;

  if (status) {
    return Number(status);
  }

  const message = error.message || "";
  const match = message.match(/\b(429|500|502|503|504|529)\b/);

  return match ? Number(match[1]) : null;
};

// ========================================
// GEMINI RETRY MECHANISM
// ========================================

const generateWithRetry = async (model, prompt) => {
  const maxAttempts = 4;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      console.log(
        `Gemini request: ${model}, attempt ${attempt}/${maxAttempts}`
      );

      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      return response.text;

    } catch (error) {
      const status = getErrorStatus(error);

      const retryableErrors = [429, 500, 502, 503, 504, 529];

      if (!retryableErrors.includes(status)) {
        throw error;
      }

      if (attempt === maxAttempts) {
        console.log("Gemini retry attempts exhausted.");
        throw error;
      }

      const delay = Math.min(
        2000 * Math.pow(2, attempt - 1),
        10000
      );

      console.log(
        `Gemini error ${status}. Retrying in ${delay / 1000} seconds...`
      );

      await wait(delay);
    }
  }
};

// ========================================
// 1. GENERATE INTERVIEW QUESTIONS
// ========================================

const generateInterviewQuestions = async (preferences) => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing in .env");
  }

  const {
    interviewType,
    experience,
    difficulty,
    jobRole,
    techStack,
  } = preferences;

  const prompt = `
You are an expert AI interview question generator.

Generate exactly 10 interview questions using these preferences:

Interview Type: ${interviewType}
Experience Level: ${experience}
Difficulty: ${difficulty}
Job Role: ${jobRole}
Skills: ${techStack || "General role-related skills"}

Requirements:
1. Generate relevant questions.
2. Match experience level and difficulty.
3. Cover the specified skills.
4. Avoid duplicate questions.
5. Return exactly 10 questions.
6. Return valid JSON only.

Use this structure:

{
  "questions": [
    {
      "questionNumber": 1,
      "question": "Interview question",
      "topic": "Related topic"
    }
  ]
}
`;

  let responseText;

  try {
    responseText = await generateWithRetry(
      "gemini-3.8-flash",
      prompt
    );
  } catch (error) {
    const status = getErrorStatus(error);

    if (status !== 503 && status !== 529) {
      throw error;
    }

    console.log(
      "Primary Gemini model unavailable. Trying fallback model..."
    );

    responseText = await generateWithRetry(
      "gemini-3.5-flash-lite",
      prompt
    );
  }

  let result;

  try {
    result = JSON.parse(responseText);
  } catch (error) {
    throw new Error("Gemini returned invalid JSON.");
  }

  if (
    !result ||
    !Array.isArray(result.questions) ||
    result.questions.length !== 10
  ) {
    throw new Error("Gemini returned an invalid question list.");
  }

  return result.questions;
};

// ========================================
// 2. EVALUATE INTERVIEW ANSWERS
// ========================================

const evaluateInterviewAnswers = async (interview) => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing in .env");
  }

  const answeredQuestions = interview.questions.map((item) => ({
    questionNumber: item.questionNumber,
    question: item.question,
    topic: item.topic,
    answer: item.answer,
  }));

  const prompt = `
You are an experienced technical and HR interview evaluator.

Evaluate the candidate's answers fairly and professionally.

INTERVIEW DETAILS:

Interview Type: ${interview.interviewType}
Experience: ${interview.experience}
Difficulty: ${interview.difficulty}
Job Role: ${interview.jobRole}
Technologies: ${interview.techStack}

CANDIDATE QUESTIONS AND ANSWERS:

${JSON.stringify(answeredQuestions, null, 2)}

EVALUATION RULES:

1. Evaluate every answer independently.
2. Give each answer a score between 0 and 10.
3. Consider correctness, relevance, clarity and completeness.
4. Do not reward incorrect or irrelevant answers.
5. Give constructive feedback in simple language.
6. Identify strengths for each answer.
7. Identify specific improvements for each answer.
8. Do not invent information about the candidate.
9. Evaluate all questions.
10. Return valid JSON only.

EXPECTED JSON STRUCTURE:

{
  "evaluations": [
    {
      "questionNumber": 1,
      "score": 8,
      "feedback": "Good explanation with relevant details.",
      "strengths": [
        "Clear explanation"
      ],
      "improvements": [
        "Include a practical example"
      ]
    }
  ],
  "overallFeedback": "Overall interview performance feedback.",
  "strengths": [
    "Good technical understanding"
  ],
  "improvements": [
    "Improve practical explanations"
  ]
}

Return exactly one evaluation for every submitted question.
Do not include Markdown or additional text.
`;

  let responseText;

  try {
    responseText = await generateWithRetry(
      "gemini-3.8-flash",
      prompt
    );
  } catch (error) {
    const status = getErrorStatus(error);

    if (status !== 503 && status !== 529) {
      throw error;
    }

    console.log(
      "Primary Gemini model unavailable. Trying fallback model..."
    );

    responseText = await generateWithRetry(
      "gemini-3.5-flash-lite",
      prompt
    );
  }

  let result;

  try {
    result = JSON.parse(responseText);
  } catch (error) {
    throw new Error("Gemini returned invalid evaluation JSON.");
  }

  if (
    !result ||
    !Array.isArray(result.evaluations) ||
    result.evaluations.length !== answeredQuestions.length ||
    typeof result.overallFeedback !== "string" ||
    !Array.isArray(result.strengths) ||
    !Array.isArray(result.improvements)
  ) {
    throw new Error("Gemini returned an invalid evaluation.");
  }

  // Validate every evaluation

  const evaluatedNumbers = new Set();

  for (const evaluation of result.evaluations) {
    if (
      !Number.isInteger(evaluation.questionNumber) ||
      !answeredQuestions.some(
        (q) => q.questionNumber === evaluation.questionNumber
      ) ||
      evaluatedNumbers.has(evaluation.questionNumber) ||
      typeof evaluation.score !== "number" ||
      !Number.isFinite(evaluation.score) ||
      evaluation.score < 0 ||
      evaluation.score > 10 ||
      typeof evaluation.feedback !== "string" ||
      !Array.isArray(evaluation.strengths) ||
      !Array.isArray(evaluation.improvements) ||
      !evaluation.strengths.every((item) => typeof item === "string") ||
      !evaluation.improvements.every((item) => typeof item === "string")
    ) {
      throw new Error("Gemini returned an invalid question evaluation.");
    }

    evaluatedNumbers.add(evaluation.questionNumber);
  }

  if (
    !result.strengths.every((item) => typeof item === "string") ||
    !result.improvements.every((item) => typeof item === "string")
  ) {
    throw new Error("Gemini returned invalid overall feedback.");
  }

  return result;
};

// ========================================
// EXPORT BOTH FUNCTIONS
// ========================================

module.exports = {
  generateInterviewQuestions,
  evaluateInterviewAnswers,
};
