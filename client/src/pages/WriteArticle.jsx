import { Edit, Sparkle } from "lucide-react";
import React, { useState } from "react";
import axios from "axios";
import { useAuth } from "@clerk/clerk-react";
import toast from "react-hot-toast";
import Markdown from "react-markdown";

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL;

const WriteArticle = () => {
  const articleLength = [
    { length: 800, text: "Short (around 800 words)" },
    { length: 1200, text: "Medium (around 1200 words)" },
    { length: 1600, text: "Long (around 1600 words)" },
  ];

  const [artLength, setArtLength] = useState(articleLength[0]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState("");
  const { getToken } = useAuth();

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = await getToken();

      const prompt = `Write a detailed blog article about ${input} with a length of around ${artLength.length} words. The article should be well-structured, informative, and engaging for readers interested in this topic.`;

      const { data } = await axios.post(
        "/api/ai/generate-article",
        { prompt, length: artLength.length },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (data?.success) {
        setContent(data.content);
      } else {
        toast.error(data.message || "Something went wrong.");
      }
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Request failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full overflow-y-scroll p-6 flex items-start flex-wrap gap-4 text-slate-700">
      {/* Form Section */}
      <form
        onSubmit={onSubmitHandler}
        className="w-full max-w-lg p-4 bg-white rounded-lg border border-gray-200"
      >
        <div className="flex items-center gap-3">
          <Sparkle className="w-6 text-[#4a7aff]" />
          <h1 className="text-xl font-semibold">Article Configuration</h1>
        </div>

        <p className="mt-6 text-sm font-medium">Article Topic</p>
        <input
          onChange={(e) => setInput(e.target.value)}
          value={input}
          type="text"
          placeholder="The future of artificial intelligence is..."
          className="w-full p-2 outline-none mt-2 text-sm border border-gray-200"
          required
        />

        <p className="text-sm font-medium mt-4">Article Length</p>
        <div className="mt-3 flex gap-3 flex-wrap sm:max-w-9/11">
          {articleLength.map((i, index) => (
            <span
              onClick={() => setArtLength(i)}
              key={index}
              className={`text-xs px-4 py-1 border rounded-full cursor-pointer ${
                artLength.text === i.text
                  ? "bg-blue-50 text-blue-700 border-blue-300"
                  : "text-gray-500 border-gray-300"
              }`}
            >
              {i.text}
            </span>
          ))}
        </div>

        <div>
          <button
            disabled={loading}
            className="w-full flex justify-center items-center gap-2 bg-gradient-to-r from-[#65ADFF] to-[#226bff] text-white px-8 py-2 mt-6 text-sm rounded-lg cursor-pointer disabled:opacity-70"
          >
            {loading ? (
              <span className="w-4 h-4 my-1 rounded-full border-2 border-t-transparent animate-spin"></span>
            ) : (
              <Edit className="w-5" />
            )}
            Generate Article
          </button>
        </div>
      </form>

      {/* Output Section */}
      <div className="w-full max-w-lg p-5 bg-white rounded-lg flex flex-col border border-gray-200 min-h-96 max-h-[600px]">
        <div className="flex items-center gap-3">
          <Edit className="w-5 h-5 text-[#4a7aff]" />
          <h1 className="text-xl font-semibold">Generated Article</h1>
        </div>

        {!content ? (
          <div className="flex-1 flex justify-center items-center">
            <div className="text-sm flex flex-col items-center gap-5 text-gray-400">
              <Edit className="w-9 h-9" />
              <p>Enter a topic and click "Generate Article" to get started.</p>
            </div>
          </div>
        ) : (
          <div className="mt-3 h-full overflow-y-scroll text-sm text-slate-600 whitespace-pre-line">
            <div className="reset-tw">
              <Markdown >
                 {content}
              </Markdown>
            </div>
            
          </div>
        )}
      </div>
    </div>
  );
};

export default WriteArticle;
