import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import galleryRouter from "./gallery";
import bookingsRouter from "./bookings";
import uploadsRouter from "./uploads";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(galleryRouter);
router.use(bookingsRouter);
router.use(uploadsRouter);

export default router;
