import React,{useState} from 'react'
import { Hash, Sparkle } from "lucide-react";
import toast from 'react-hot-toast';
import Markdown from 'react-markdown';
import { useAuth } from '@clerk/clerk-react';
import axios from 'axios';

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL;

const BlogTitles = () => {
   const blogcategory = ['Genral', 'Technology', 'Health', 'Finance', 'Travel', 'Food', 'Lifestyle', 'Education', 'Entertainment', 'Sports'];
    const [selectedCategory, setSelectedCategory] = useState(blogcategory[0]);
    const [input, setInput] = useState("");
      const [loading, setLoading] = useState(false);
  const [content, setContent] = useState("");
  const { getToken } = useAuth();


    const onSubmitHandler=async (e)=>{
      e.preventDefault()
      try{
        setLoading(true)
        const prompt = `Generate a catchy blog title about ${input} in the category of ${selectedCategory}. The title should be engaging and relevant to the topic.`
        const token = await getToken();
        const {data}=await axios.post('/api/ai/generate-blog-title',{prompt},{
          headers:{
            Authorization:`Bearer ${token}`
          }
        })
        if(data?.success){
          setContent(data.content)
        }else{
          toast.error(data.message)
        }
        setLoading(false)
      }catch(error){
        setLoading(false)
        toast.error(error.message)
      }
  }
  return (
     <div className="h-full overflow-y-scroll p-6 flex items-start flex-wrap gap-4 text-slate-700">
      {/*first colom*/}
      <form onSubmit={onSubmitHandler} className="w-full max-w-lg p-4 bg-white rounded-lg border border-gray-200">
        <div className="flex items-center gap-3">
          <Sparkle className="w-6 text-[#8e37eb]" />
          <h1 className="text-xl font-semibold">AI Title Generator</h1>
        </div>
        <p className="mt-6 text-sm font-medium">Keyword</p>
        <input
          onChange={(e) => setInput(e.target.value)}
          value={input}
          type="text"
          placeholder="This future of artificial intelligence is ...."
          className="w-full p-2 outline-none mt-2 text-sm border border-gray-200"
          required
        />
        <p className="text-sm font-medium mt-4">Category</p>
        <div className="mt-3 flex gap-3 flex-wrap sm:max-w-9/11">
          {blogcategory.map((i) => (
            <span
              onClick={() => setSelectedCategory(i)}
              className={`text-xs px-4 py-1 border rounded-full cursor-pointer ${
                selectedCategory === i
                  ? "bg-purple-50 text-purple-700"
                  : "text-gray-500 border-gray-300"
              } `}
              key={i}
            >
              {i}
            </span>
          ))}
        </div>
        <br />
        <div>
          <button disabled={loading} type="submit" className="w-full flex justify-center items-center gap-2 bg-gradient-to-r from-[#c341f6] to-[#8e37eb] text-white px-8 py-2 mt-6 text-sm rounded-lg cursor-pointer">
          {loading ? <span className='w-4 h-4 my-1 rounded-full border-2 border-t-transparent animate-spin'></span>:<Hash className="w-5" />}
          Generate Title
        </button>
        </div>
      </form>
      {/*second colom*/}
      <div className="w-full max-w-lg  p-5 bg-white rounded-lg flex flex-col border border-gray-200 min-h-96">
        <div className="flex items-center gap-3">
          <Hash className="w-5 h-5 text-[#8e37eb]"/>
          <h1 className="text-xl font-semibold">Generated Title</h1>
        </div>
        
        
          {!content ? (
           <div className="flex-1 flex justify-center items-center">
            <div className="text-sm flex flex-col items-center gap-5 text-gray-400">
              <Hash className="w-9 h-9"/>
              <p>Enter a topic and click "Generate Title" to get started..</p>
            </div>
            
            </div>
          ) : (
            <div className="mt-3 h-full overflow-y-scroll text-sm"> 
              <div className="reset-tw">
                <Markdown>{content}</Markdown>
              </div>
            </div>
            
          )}
        </div>
      </div>
    
  )
}

export default BlogTitles