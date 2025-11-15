import { Eraser } from 'lucide-react';
import React, { useState } from 'react'
import toast from 'react-hot-toast';

import { useAuth } from '@clerk/clerk-react';
import axios from 'axios';

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL;

const RemoveBackground = () => {
  const [input,setInput]=useState('');
  const [loading, setLoading] = useState(false);
    const [content, setContent] = useState("");
    const { getToken } = useAuth();
  const onSubmitHandler = async (e) => {
  e.preventDefault();

  if (!input) {
    toast.error("Please upload an image");
    return;
  }

  try {
    setLoading(true);

    const formData = new FormData();
    formData.append("image", input);

    const token = await getToken();

    const response = await axios.post(
      "/api/ai/remove-image-background",
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      }
    );

    if (response.data.success) {
      setContent(response.data.content);
    } else {
      toast.error(response.data.message);
    }
  } catch (error) {
    console.error(error);
    toast.error(error.message);
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="h-full overflow-y-scroll p-6 flex items-start flex-wrap gap-4 text-slate-700">
      {/*first colom*/}
      <form onSubmit={onSubmitHandler} className="w-full max-w-lg p-4 bg-white rounded-lg border border-gray-200">
        <div className="flex items-center gap-3">
          <Eraser className="W-6 text-[#f17c07]" />
          <h1 className="text-xl font-semibold">Background Removal</h1>
        </div>
        <p className="mt-6 text-sm font-medium">Uplaod Image</p>
        <input
          onChange={(e) => setInput(e.target.files[0])}
          
          type="file"
          accept="image/*"
          className="w-full p-2 outline-none mt-2 text-sm border border-gray-200"
          required
        />
        <p className='text-sm text-gray-500 mt-3'>Support jpg, jpeg, png files</p>

      
        <div>
          <button disabled={loading} class="w-full flex justify-center itrms-center gap-2 bg-gradient-to-r from-[#ffa340] to-[#ffa200] text-white px-8 py-2 mt-6 text-sm rounded-lg cursor-pointer">
          {loading ? <span className='w-4 h-4 my-1 rounded-full border-2 border-t-transparent animate-spin'></span>:<Eraser className="w-5" />}
          Removal Background
        </button>
        </div>
      </form>
      {/*second colom*/}
      {/* Result column */}
<div className="w-full max-w-lg p-5 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col min-h-[420px]">
  <div className="flex items-center gap-3 mb-4">
    <Eraser className="w-5 h-5 text-[#f17c07]" />
    <h1 className="text-xl font-semibold text-slate-700">Processed Image</h1>
  </div>

  {!content ? (
    <div className="flex-1 flex flex-col justify-center items-center text-center text-gray-400">
      <Eraser className="w-10 h-10 mb-3 opacity-50" />
      <p className="text-sm">Upload an image to remove the background</p>
    </div>
  ) : (
    <div className="flex-1 flex justify-center items-center overflow-hidden rounded-lg border border-gray-100 bg-gray-50 p-3">
      <img
        src={content}
        alt="Processed"
        className="max-h-full max-w-full object-contain rounded-lg"
      />
    </div>
  )}
</div>

    </div>
  )
}

export default RemoveBackground