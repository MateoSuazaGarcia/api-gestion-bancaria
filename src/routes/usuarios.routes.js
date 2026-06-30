import { Router } from "express";
import { methodsUsers } from "../controllers/usuarios.controller.js";
const router = Router()

router.post("/usuarios",methodsUsers.createUser)
router.get("/usuarios",methodsUsers.getUsers)
router.delete("/usuarios/:id",methodsUsers.deleteUser)
router.put("/usuarios/:id",methodsUsers.actualizarUsuario)



export default router;