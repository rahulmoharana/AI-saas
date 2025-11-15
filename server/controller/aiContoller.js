import OpenAI from "openai";
import fs from 'fs'
import sql from "../configs/db.js";

import { clerkClient } from "@clerk/express";
import FormData from "form-data";
import axios from "axios";
import {v2 as cloudinary} from 'cloudinary';
import pdf from "pdf-parse-fixed";





const AI = new OpenAI({
  apiKey: process.env.GEMINI_API_KEY,
  baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
});

export const generateArticle = async (req, res) => {
  try {
    const { userId } = req.auth();
    const { prompt, length } = req.body;
    const plan = req.plan;
    const free_usage = req.free_usage;

    if (plan !== "premium" && free_usage >= 10) {
      return res.json({
        success: false,
        message: "Free usage limit exceeded. Please upgrade to premium plan.",
      });
    }

    const response = await AI.chat.completions.create({
      model: "gemini-2.0-flash",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: length,
    });

    const content = response.choices[0].message.content;

    await sql`
      INSERT INTO creations (user_id, prompt, content, type)
      VALUES (${userId}, ${prompt}, ${content}, 'article')
    `;

    if (plan !== "premium") {
      await clerkClient.users.updateUser(userId, {
        privateMetadata: { free_usage: free_usage + 1 },
      });
    }

    res.json({ success: true, content });
  } catch (error) {
    console.error(error.message);
    res.json({ success: false, message: error.message });
  }
};

export const generateBlogTitle = async (req, res) => {
  try {
    const { userId } = req.auth();
    const { prompt } = req.body;
    const plan = req.plan;
    const free_usage = req.free_usage;

    if (plan !== "premium" && free_usage >= 10) {
      return res.json({
        success: false,
        message: "Free usage limit exceeded. Please upgrade to premium plan.",
      });
    }

    const response = await AI.chat.completions.create({
      model: "gemini-2.0-flash",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 1000,
    });

    const content = response.choices[0].message.content;

    await sql`
      INSERT INTO creations (user_id, prompt, content, type)
      VALUES (${userId}, ${prompt}, ${content}, 'article')
    `;

    if (plan !== "premium") {
      await clerkClient.users.updateUser(userId, {
        privateMetadata: { free_usage: free_usage + 1 },
      });
    }

    res.json({ success: true, content });
  } catch (error) {
    console.error(error.message);
    res.json({ success: false, message: error.message });
  }
};
export const generateImage = async (req, res) => {
  try {
    const { userId } = req.auth();
    const { prompt,style, publish } = req.body;
    const plan = req.plan;

    if (plan !== "premium") {
      return res.json({
        success: false,
        message: "Free usage limit exceeded. Please upgrade to premium plan.",
      });
    }

    if (!prompt) {
      return res.json({ success: false, message: "Prompt is required" });
    }

    if (!process.env.CLIPDROP_API_KEY) {
      throw new Error("Clipdrop API key missing");
    }

    // ✅ Correct FormData implementation
    const formdata = new FormData();
    formdata.append("prompt", `${prompt}, in ${style} style`);

    const {data} = await axios.post(
      "https://clipdrop-api.co/text-to-image/v1",
      formdata,
      {
        headers: {
          "x-api-key": process.env.CLIPDROP_API_KEY,},
        responseType: "arraybuffer",
      }
    );

    // ✅ Encode correct buffer
    const base64 = Buffer.from(data, "binary").toString("base64");
    const baseImage = `data:image/png;base64,${base64}`;

    const {secure_url} = await cloudinary.uploader.upload(baseImage);
    

    await sql`
      INSERT INTO creations (user_id, prompt, content, type, publish)
      VALUES (${userId}, ${prompt}, ${secure_url}, 'image', ${publish ?? false})
    `;

    return res.json({ success: true, content: secure_url });

  } catch (error) {
    console.error(error);
    return res.json({ success: false, message: error.message });
  }
};
export const removeImageBackground = async (req, res) => {
  try {
    const { userId } = req.auth();
    const image=req.file;
    const plan = req.plan;

    if (plan !== "premium") {
      return res.json({
        success: false,
        message: "This feature is available for premium users only.",
      });
    }

  

    console.log("FILE PATH:", image?.path);

   console.log("BODY:", req.body);
console.log("FILE:", image);

   

    const {secure_url} = await cloudinary.uploader.upload(image.path,{
      transformation:[
        {
          effect:"background_removal",
          background_removal: 'remove_the_background'
        }
      ]
    });
    

    await sql`
      INSERT INTO creations (user_id, prompt, content, type)
      VALUES (${userId}, 'Remove background from image', ${secure_url}, 'image')
    `;

    return res.json({ success: true, content: secure_url });

  } catch (error) {
    console.error(error);
    return res.json({ success: false, message: error.message });
  }
};
export const removeImageObject = async (req, res) => {
  try {
    const { userId } = req.auth();
    const { object } = req.body;
    const image = req.file;
    const plan = req.plan;

    if (plan !== "premium") {
      return res.json({
        success: false,
        message: "This feature is available for premium users only.",
      });
    }

    if (!object) {
      return res.json({ success: false, message: "Object field is required." });
    }

    if (!image) {
      return res.json({ success: false, message: "Image file is missing." });
    }

   

    // Upload with transformation applied and save final asset
    const { secure_url } = await cloudinary.uploader.upload(image.path, {
      resource_type: "image",
      effect: `gen_remove:${object}`,
    });

    await sql`
      INSERT INTO creations (user_id, prompt, content, type)
      VALUES (${userId}, ${`Remove Object ${object} From image`}, ${secure_url}, 'image')
    `;

    return res.json({ success: true, content: secure_url });

  } catch (error) {
    console.error(error);
    return res.json({ success: false, message: error.message });
  }
};


export const resumeReview = async (req, res) => {
  try {
    const { userId } = req.auth();
    const resume = req.file;
    const plan = req.plan;

    if (plan !== "premium") {
      return res.json({
        success: false,
        message: "This feature is available for premium users only.",
      });
    }

    if (!resume) {
      return res.json({ success: false, message: "No resume uploaded." });
    }

    if (resume.size > 5 * 1024 * 1024) {
      return res.json({
        success: false,
        message: "File size should be less than 5MB",
      });
    }

    const dataBuffer = fs.readFileSync(resume.path);

    // ✅ Correct PDF parsing
    const pdfData = await pdf(dataBuffer);

    const text = pdfData.text || "";

    const prompt = `
You are a resume analysis engine, not a chat assistant.
Do not greet, do not ask for content, do not explain.

Analyze the resume below and output ONLY:

1. Strengths (bullet points)
2. Weaknesses (bullet points)
3. Actionable Improvements (bullet points)
4. ATS Keyword Suggestions (bullet points)

Resume content:
${text}
`;

    const response = await AI.chat.completions.create({
      model: "gemini-2.0-flash",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 1000,
    });

    const content = response.choices[0].message.content;

    await sql`
      INSERT INTO creations (user_id, prompt, content, type)
      VALUES (${userId}, ${"Resume Review"}, ${content}, 'resume-review')
    `;

    return res.json({ success: true, content });

  } catch (error) {
    console.error(error);
    return res.json({ success: false, message: error.message });
  }
};

export const getPublishCreations = async (req, res) => {
  try {
    const creations = await sql`SELECT * FROM creations WHERE publish=true ORDER BY created_at DESC `;
    res.json({ success: true, creations });

  } catch (error) {
    console.error(error);
    return res.json({ success: false, message: error.message });
  }
};

export const toggleLikeCreations = async (req, res) => {
  try {
    const {userid}=req.auth();
    const {id}=req.body;
    const [creation]= await sql`SELECT * FROM creations WHERE id=${id} `;
    if(!creation){
      return res.json({success:false,message:"Creation not found"})
    }

    const currentLikes = creation.likes;
    const userIdstr = userId.toString();
    let updatedLikes;
    let message;
    if(currentLikes.includes(userIdstr)){
      updatedLikes= currentLikes.filter((user)=> user !== userIdstr);
      message="Like removed";
    }else{
      updatedLikes = [...currentLikes,userid]
      message= "creation liked"
    }
    const formattedArray = `{${updatedLikes.join(',')}}`
    await sql`UPDATE creations SET likes=${formattedArray}::text[] WHERE id=${id} `
    
    res.json({ success: true, message });

  } catch (error) {
    console.error(error);
    return res.json({ success: false, message: error.message });
  }
};


