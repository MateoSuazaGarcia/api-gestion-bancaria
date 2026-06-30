import express from "express";
import routerUsuarios from "./routes/usuarios.routes.js";
import routerPrestamos from "./routes/prestamo.routes.js";
import routerReportes from "./routes/reportes.routes.js";
import routerTransacciones from "./routes/transacciones.routes.js";

const app = express();

app.set("port", 3000);
app.use(express.json());


app.use( routerUsuarios);
app.use(routerPrestamos);
app.use( routerReportes);
app.use(routerTransacciones);
export default app;
