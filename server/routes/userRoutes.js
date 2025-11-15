import express from 'express';
import { auth } from '../middlewares/auth.js';
import { getUserCreations } from '../controller/userController.js';
import { getPublishCreations, toggleLikeCreations } from '../controller/aiContoller.js';

const userRouter = express.Router();
userRouter.get('/get-user-creations',auth,getUserCreations)
userRouter.get('/get-publish-creations',auth,getPublishCreations)
userRouter.post('/get-like-creations',auth,toggleLikeCreations)

export default userRouter;