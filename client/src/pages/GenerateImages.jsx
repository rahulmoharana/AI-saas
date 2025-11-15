import { Image, Sparkle, Sparkles } from 'lucide-react'
import React, { useState } from 'react'
import toast from 'react-hot-toast';
import Markdown from 'react-markdown';
import { useAuth } from '@clerk/clerk-react';
import axios from 'axios';


axios.defaults.baseURL = import.meta.env.VITE_BASE_URL;

const GenerateImages = () => {
  const [input,setInput]=useState('')
  const style = ['Cartoon', 'Realistic', '3D', 'Pixel Art', 'Anime', 'Sketch', 'Painting', 'Low Poly', 'Isometric', 'Flat']
  const [selectedStyle,setSelectedStyle]=useState(style[0])
  const [publish,setPublish]=useState(false)
      const [loading, setLoading] = useState(false);
  const [content, setContent] = useState("");
  const { getToken } = useAuth();

 const onSubmitHandler = async (e) => {
  e.preventDefault();

  if (!input.trim()) {
    toast.error("Enter a prompt.");
    return;
  }

  try {
    setLoading(true);

    const token = await getToken();

    const { data } = await axios.post(
      "/api/ai/generate-image",
      {
        prompt: input,
        style: selectedStyle,
        publish
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!data.success) {
      toast.error(data.message || "Generation failed");
      return;
    }

    setContent(data.content);

  } catch (err) {
    console.log(err);
    toast.error(err.message);
  } finally {
    setLoading(false);
  }
};


  return (
     <div className="h-full overflow-y-scroll p-6 flex items-start flex-wrap gap-4 text-slate-700">
      {/*first colom*/}
      <form onSubmit={onSubmitHandler} className="w-full max-w-lg p-4 bg-white rounded-lg border border-gray-200">
        <div className="flex items-center gap-3">
          <Sparkles className="W-6 text-[#20e029]" />
          <h1 className="text-xl font-semibold">AI Image Generator</h1>
        </div>
        <p className="mt-6 text-sm font-medium">Keyword</p>
        <textarea
          onChange={(e) => setInput(e.target.value)}
          value={input}
          rows={7}
          cols={30}
          placeholder="This future of artificial intelligence is ...."
          className="w-full p-2 outline-none mt-2 text-sm border border-gray-200"
          required
        />
        <p className="text-sm font-medium mt-4">Category</p>
        <div className="mt-3 flex gap-3 flex-wrap sm:max-w-9/11">
          {style.map((i) => (
            <span
              onClick={() => setSelectedStyle(i)}
              className={`text-xs px-4 py-1 border rounded-full cursor-pointer ${
                selectedStyle === i
                  ? "bg-green-50 text-green-700"
                  : "text-gray-500 border-gray-300"
              } `}
              key={i}
            >
              {i}
            </span>
          ))}
        </div>
        <div className="my-6 flex items-center gap-2">
          <label className='relative cursor-pointer'>
            <input type="checkbox" onChange={(e)=>setPublish(e.target.checked)} checked={publish} className='sr-only peer'/>
            <div className='w-9 h-5 bg-slate-300 rounded-full peer-checked:bg-green-500 transition'></div>

            <span className='absolute left-1 top-1 w-3 h-3 bg-white rounded-full transition peer-checked:translate-x-4'></span>
           

          </label>
           <p className="text-sm">Make this image Public</p>
        </div>
        
        <div>
          <button disabled={loading} class="w-full flex justify-center itrms-center gap-2 bg-gradient-to-r from-[#6ef641] to-[#19e103] text-white px-8 py-2 mt-6 text-sm rounded-lg cursor-pointer">
          {loading ? <span className='w-4 h-4 my-1 rounded-full border-2 border-t-transparent animate-spin'></span>:<Image className="w-5" />}
          Generate Image
        </button>
        </div>
      </form>
      {/*second colom*/}
      <div className="w-full max-w-lg  p-5 bg-white rounded-lg flex flex-col border border-gray-200 min-h-96">
        <div className="flex items-center gap-3">
          <Image className="w-5 h-5 text-[#45eb1b]"/>
          <h1 className="text-xl font-semibold">Generated Image</h1>
        </div>
       {
        !content ?(
           <div className="flex-1 flex justify-center items-center">
          <div className="text-sm flex flex-col items-center gap-5 text-gray-400">
            <Image className="w-9 h-9"/>
            <p>Enter a topic and click "Generate Image" to get started..</p>

          </div>
          
        </div>
        ):(
          <div className='mt-3 h-full'>
            <img src={content} alt='image' className='w-full h-full'/>
          </div>
        )
       }
      </div>
    </div>
  )
}

export default GenerateImages