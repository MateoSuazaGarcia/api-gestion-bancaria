import { Router } from "express";
import { methodsTransacciones } from "../controllers/transacciones.controller.js";

const router = Router();

router.post("/transacciones", methodsTransacciones.crearTransaccion);
router.get("/transacciones", methodsTransacciones.obtenerTransacciones);
router.post("/transacciones/entre-usuarios", methodsTransacciones.realizarTransaccion);

export default router;
