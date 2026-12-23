import { Router, type IRouter } from "express";
import healthRouter from "./health";
import contactRouter from "./contact";
import profilePhotoRouter from "./profile-photo";
import portfolioDataRouter from "./portfolio-data";

const router: IRouter = Router();

router.use(healthRouter);
router.use(contactRouter);
router.use(profilePhotoRouter);
router.use(portfolioDataRouter);

export default router;
