import {  Scissors } from 'lucide-react';
import React, { useState } from 'react'
import { useAuth } from '@clerk/clerk-react';
import axios from 'axios';
import toast from 'react-hot-toast';

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL;

const RemoveObject = () => {
   const [input,setInput]=useState('');
      const [object,setObject]=useState('');
       const [loading, setLoading] = useState(false);
          const [content, setContent] = useState("");
          const { getToken } = useAuth();

    const onSubmitHandler=async (e)=>{
        e.preventDefault()
        try {
          setLoading(true)
          if(object.split(' ').length > 1){
            return toast("Please describe only  object to remove")
          }
        const formData = new FormData()
        formData.append('image',input)
        formData.append('object',object)
        const token = await getToken()
        const {data} = await axios.post('/api/ai/remove-image-object',formData,{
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
          <Scissors className="W-6 text-[#4a7aff]" />
          <h1 className="text-xl font-semibold">Object Removal</h1>
        </div>
        <p className="mt-6 text-sm font-medium">Uplaod Image</p>
        <input
          onChange={(e) => setInput(e.target.files[0])}
          
          type="file"
          accept="image/*"
          className="w-full p-2 outline-none mt-2 text-sm border border-gray-200"
          required
        />
        <textarea
          cols={4}
          rows={9}
          onChange={(e) => setObject(e.target.value)}
          value={object}
          type="text"
          placeholder="describe the object to remove"
          className="w-full p-2 outline-none mt-2 text-sm border border-gray-200"
          required
        />
        

      
        <div>
          <button disabled={loading} class="w-full flex justify-center itrms-center gap-2 bg-gradient-to-r from-[#3b35e8] to-[#153cff] text-white px-8 py-2 mt-6 text-sm rounded-lg cursor-pointer">
          {
            loading ?<span className='w-4 h-4 my-1 rounded-full border-2 border-t-transparent animate-spin'></span> :<Scissors className="w-5" />
          }
          Removal Background
        </button>
        </div>
      </form>
      {/*second colom*/}
      <div className="w-full max-w-lg  p-5 bg-white rounded-lg flex flex-col border border-gray-200 min-h-96">
        <div className="flex items-center gap-3">
          <Scissors className="w-5 h-5 text-[#0713f1]"/>
          <h1 className="text-xl font-semibold">Processed Image</h1>
        </div>
        {
          !content ?(
            <div className="flex-1 flex justify-center items-center">
          <div className="text-sm flex flex-col items-center gap-5 text-gray-400">
            <Scissors className="w-9 h-9"/>
            <p>Upload image for Remove background</p>

          </div>
          
        </div>
          )
          :
          (
            <img src={content} className='mt-3 h-full w-full' alt="" srcset="" />
          )
        }
        
      </div>
    </div>
  )
}

export default RemoveObject