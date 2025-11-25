// // openaiHelper.js
// import OpenAI from 'openai';

// const configuration = new OpenAI({
//   apiKey: process.env.OPEN_AI_KEY, // Replace with your actual OpenAI API key
// });

// const openai = new OpenAI(configuration);

// export const getATSFeedback = async (resumeText, jobTitle) => {
//   const prompt = `
//     I want you to act as an ATS (Applicant Tracking System) evaluator.
//     The job title for this position is: "${jobTitle}"
//     Please review the following resume content and provide feedback on its ATS compatibility.
//     Return an ATS score (from 0 to 100) based on relevance, keyword usage, and formatting.
//     Also, provide feedback for improvement, if necessary.

//     Resume: 
//     "${resumeText}"
//   `;

//   try {
//     const response = await openai.createCompletion({
//       model: 'text-davinci-003', // You can use another model if you prefer
//       prompt: prompt,
//       max_tokens: 1500, // You can adjust the token limit based on your requirements
//       temperature: 0.7,  // You can adjust this to control creativity (lower is more focused)
//     });

//     const result = response.data.choices[0].text.trim();
//     return result; // This will return both the score and the feedback
//   } catch (error) {
//     console.error('Error interacting with OpenAI:', error);
//     throw error;
//   }
// };


// import OpenAI from 'openai';

// const openai = new OpenAI({
//   apiKey: process.env.OPEN_AI_KEY,  // Replace with your actual OpenAI API key
// });



// async function getATSFeedback(resumeText, jobTitle) {
//   try {
//     const prompt = `
//       I want you to act as an ATS (Applicant Tracking System) evaluator.
//       The job title for this position is: "${jobTitle}"
//       Please review the following resume content and provide feedback on its ATS compatibility.
//       Return an ATS score (from 0 to 100) based on relevance, keyword usage, and formatting.
//       Also, provide feedback for improvement, if necessary.

//       Resume: 
//       "${resumeText}"
//     `;

//     // Call OpenAI API with the prompt
//     const response = await openai.chat.completions.create({
//       model: 'gpt-3.5',  // You can use a different model if needed
//       messages: [
//         { role: 'system', content: 'You are an ATS evaluator that provides scores and feedback on resumes.' },
//         { role: 'user', content: prompt },
//       ],
//     });

//     // Return the response content which will include the ATS score and feedback

//     return response.choices[0].message.content;
//   } catch (error) {
//     console.error('Error interacting with OpenAI:', error);
//     throw new Error('Failed to generate ATS feedback');
//   }
// }

// export { getATSFeedback };


// OpenAI.js or any file you're using to interact with Gemini
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_AI_KEY });



export async function atsResponse(jobTitle, resumeText) {

  const prompt = `
  I want you to act as an ATS (Applicant Tracking System) evaluator.

  ### Job Title:
  "${jobTitle}"

  ### Resume Text:
  "${resumeText}"

  ### Task:
  Analyze the resume content and return a detailed evaluation.

  Your response should strictly follow this JSON format:
  {
    "ats_score": <number between 0 and 100>,
    "verdict": "<short summary of the overall compatibility>",
    "strengths": ["<point 1>", "<point 2>", ...],
    "areas_of_improvement": ["<point 1>", "<point 2>", ...],
    "recommendations": "<optional recommendations for improvement>",
    "keywords_matched": ["<keyword1>", "<keyword2>", ...]
  }

  Make sure the response is a valid JSON object only — do not include any other text or explanations.
  `;



  // const response = await ai.models.generateContent({
  //   model: "gemini-2.0-flash",
  //   contents: `${prompt}`,
  // });

  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash",
    contents: [{ role: "user", parts: [{ text: prompt }] }],
  });

  // const text = await response.response.text();

 console.log(response)

  try {
    return response; // return parsed JSON to frontend
  } catch (e) {
    return { error: "Invalid response from AI"};
  }

}

