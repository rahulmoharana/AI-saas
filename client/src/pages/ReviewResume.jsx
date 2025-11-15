import { DockIcon } from 'lucide-react';
import React,{useState} from 'react'
import { useAuth } from '@clerk/clerk-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import Markdown from "react-markdown";

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL;

const ReviewResume = () => {
   const [input,setInput]=useState('');
    const [loading, setLoading] = useState(false);
             const [content, setContent] = useState("");
             const { getToken } = useAuth();
   
       
  
      const onSubmitHandler=async(e)=>{
          e.preventDefault()
            try {
          setLoading(true)
        
        const formData = new FormData()
        formData.append('resume',input)
        
        const token = await getToken()
        const {data} = await axios.post('/api/ai/review-resume',formData,{
          headers:{
            Authorization:`Bearer ${token}`,
            "Content-Type": "multipart/form-data"
          }
        })
        if(data.success){
          setContent(data.content)
        }else{
          toast.error(data.message)
        }
        
        setLoading(false)
            
          } catch (error) {
            toast.error(error.message)
            
          }
      
    }
  return (
    <div className="h-full overflow-y-scroll p-6 flex items-start flex-wrap gap-4 text-slate-700">
      {/*first colom*/}
      <form onSubmit={onSubmitHandler} className="w-full max-w-lg p-4 bg-white rounded-lg border border-gray-200">
        <div className="flex items-center gap-3">
          <DockIcon className="W-6 text-[#ff4af0]" />
          <h1 className="text-xl font-semibold">Review Resume</h1>
        </div>
        <p className="mt-6 text-sm font-medium">Uplaod Image</p>
        <input
          onChange={(e) => setInput(e.target.files[0])}
          
          type="file"
          accept="image/pdf"
          className="w-full p-2 outline-none mt-2 text-sm border border-gray-200"
          required
        />
        
        

      
        <div>
          <button disabled={loading} class="w-full flex justify-center itrms-center gap-2 bg-gradient-to-r from-[#d035e8] to-[#8a03ff] text-white px-8 py-2 mt-6 text-sm rounded-lg cursor-pointer">
            {
              loading ?<span className='w-4 h-4 my-1 rounded-full border-2 border-t-transparent animate-spin'></span>:<DockIcon className="w-5" />
            }
          
          Review Resume
        </button>
        </div>
      </form>
      {/*second colom*/}
      <div className="w-full max-w-lg  p-5 bg-white rounded-lg flex flex-col border border-gray-200 min-h-96 max-h-120">
        <div className="flex items-center gap-3">
          <DockIcon className="w-5 h-5 text-[#ed07f1]"/>
          <h1 className="text-xl font-semibold">Analysis Result</h1>
        </div>
        {
          !content?(
            <div className="flex-1 flex justify-center items-center">
          <div className="text-sm flex flex-col items-center gap-5 text-gray-400">
            <DockIcon className="w-9 h-9"/>
            <p>Upload image for Review Resume</p>

          </div>
          
        </div>

          ):(
            <div className="mt-3 h-full overflow-y-scroll text-sm text-slate-600">
              <div className='reset-tw'>
                <Markdown>{content}</Markdown>
              </div>
            </div>
          )
        }
        
      </div>
    </div>
  )
}

export default ReviewResume