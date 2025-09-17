import express from "express";
import authRouter from "../module/auth/auth.route.js";
import profileRouter from "../module/profile/profile.route.js";


const allRouter = express.Router();

const moduleRoutes = [
    {
        path: "/auth",
        router: authRouter
    },
    {
        path: "/profile",
        router: profileRouter
    },
    
     

];

moduleRoutes.forEach((route) => allRouter.use(route.path,route.router));

export default allRouter;