import { Router } from "express";
import { methodsPrestamos } from "../controllers/prestamos.controller.js";


const router = Router()

router.post("/prestamo", methodsPrestamos.crearPrestamo)
router.get("/prestamo",methodsPrestamos.obtenerPrestamos)
router.delete("/prestamo/:id",methodsPrestamos.eliminarPrestamo)
router.put("/prestamo/:id",methodsPrestamos.actualizarEstadoPrestamo)
router.post("/prestamo/pago",methodsPrestamos.pagarPrestamo)

export default router;