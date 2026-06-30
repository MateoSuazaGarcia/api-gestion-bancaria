import { Router } from "express";
import { methodsReportes } from "../controllers/reportes.controller.js";

const router = Router();

router.get("/reportes", methodsReportes.obtenerReportes);

export default router;
