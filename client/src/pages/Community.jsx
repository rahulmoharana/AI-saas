import React, { useEffect, useState } from 'react'
import {useAuth, useUser} from '@clerk/clerk-react'
import { dummyPublishedCreationData } from '../assets/assets'
import { Heart } from 'lucide-react'
import axios from 'axios';
import toast from 'react-hot-toast';

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL;


const Community = () => {
  const[creation,setCreation]=useState([])
  const {getToken}=useAuth()
  const {user}=useUser()
  const[loading,setLoading]=useState(true)


  const fetchCreations=async()=>{
    try {
      const {data}= await axios.get('/api/user/get-publish-creations',{
        headers:{
          Authorization:`Bearer ${await getToken()}`
        }
      })  
      if(data.success){
        
        
        setCreation(data.creations)
        console.log(creation);
      } else{
        toast.error(data.message)
      } 
    } catch (error) {
      toast.error(error.message)
    }
    setLoading(false)
  }
 const imageLikeToggle = async (id) => {
  try {
    const { data } = await axios.post(
      "/api/user/get-like-creations",
      { id },
      {
        headers: {
          Authorization: `Bearer ${await getToken()}`,
        },
      }
    );

    if (data.success) {
      await fetchCreations();
      toast.success(data.message);
    } else {
      toast.error(data.message);
    }
  } catch (error) {
    toast.error(error.message);
  }
};

  useEffect(()=>{
    if(user){
      fetchCreations()
    }
  },[user])
  return (
    <div className='flex-1 h-full flex flex-col gap-4 p-6'>
      <h1 className='text-xl font-semibold'>Creations</h1>
      <div className="bg-white h-full w-full rounded-xl overflow-y-scroll">
        {creation.map((creation,index)=>(
          <div key={index} className='relative group inline-block pl-3 pt-3 w-full sm:max-w-1/2 lg:max-w-1/3'>
            <img src={creation.content} alt="" className='w-full h-full object-cover rounded-lg' />
            <div className='absolute bottom-0 top-0 right-0 left-3 flex gap-2 items-end justify-end group-hover:justify-between p-3 group-hover:bg-gradient-to-b from-transparent to-black/80 text-white rounded-lg'>
              <p className='text-sm hidden group-hover:block'>{creation.prompt}</p>
              <div className='flex gap-1 items-center'>
                <p>{creation.likes.length}</p>
                <Heart onClick={()=>imageLikeToggle(creation.id)} className={`min-h-5 h-5 hover:scale-110 cursor-pointer ${creation.likes.includes(user.id) ? 'text-red-500' : 'text-gray-500'}`} />
              </div>
            </div>
          </div>
        ))}

      </div>

    </div>
  )
}

export default Community