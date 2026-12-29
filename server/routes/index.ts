import { Router } from "express";
import healthRoutes from "./health.routes.js";
import extractRoutes from "./extract.routes.js";

const apiRouter = Router();

apiRouter.use(healthRoutes);
apiRouter.use(extractRoutes);

export default apiRouter;
