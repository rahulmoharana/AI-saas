import sql from '../configs/db.js';

export const getUserCreations= async(req,res)=>{
    try{
        const {userId}= req.auth();
     const creations = await  sql `SELECT * FROM creations WHERE user_id=${userId} ORDER BY created_at DESC`
     res.json({success:true,creations})
    }
    catch(error){
        res.json({success:false,message:error.message})
    }
}
export const toggleLikeCreations= async(req,res)=>{
    try {
    const { userId } = req.auth();
    const { id } = req.body;

    const creation = await sql`
      SELECT * FROM creations WHERE id = ${id}
    `;

    if (!creation[0]) {
      return res.json({ success: false, message: "Creation not found" });
    }

    let likes = creation[0].likes || [];

    // Toggle
    if (likes.includes(userId)) {
      likes = likes.filter(uid => uid !== userId);
      await sql`UPDATE creations SET likes=${likes} WHERE id=${id}`;
      return res.json({ success: true, message: "Unliked" });
    } else {
      likes.push(userId);
      await sql`UPDATE creations SET likes=${likes} WHERE id=${id}`;
      return res.json({ success: true, message: "Liked" });
    }

  } catch (error) {
    res.json({ success: false, message: error.message });
  }
}