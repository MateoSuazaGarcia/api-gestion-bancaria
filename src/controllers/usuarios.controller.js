import { getConnection } from "../database/database.js"

const createUser = async (req,res)=>{

    try {
    const { nombre, email, contrasena, numero_cuenta, tipo, saldo } = req.body;

    const connection = await getConnection();

    const query = `
    INSERT INTO usuarios (nombre, email, contrasena, numero_cuenta, tipo, saldo)
    VALUES (?, ?, ?, ?, ?, ?)
    `;

    const [result] = await connection.query(query, [
    nombre,
    email,
    contrasena,
    numero_cuenta,
    tipo,
    saldo
    ]);

    res.status(201).json({
    message: "Usuario creado correctamente",
    id: result.insertId
    });
} catch (error) {
    console.error("Error al crear usuario:", error);
    res.status(500).json({ message: "Error al crear usuario" });
}



}

const getUsers = async (req, res) => {
try {
    const connection = await getConnection();
    const [rows] = await connection.query("SELECT * FROM usuarios");
    res.json(rows);
} catch (error) {
    console.error("Error al obtener usuarios:", error);
    res.status(500).json({ message: "Error al obtener usuarios" });
}
};

const deleteUser = async (req, res) => {
try {
    const { id } = req.params; // Tomamos el ID de la URL
    const connection = await getConnection();

    const [result] = await connection.query(
    "DELETE FROM usuarios WHERE id = ?",
    [id]
    );

    if (result.affectedRows > 0) {
    res.json({ message: "Usuario eliminado correctamente" });
    } else {
    res.status(404).json({ message: "Usuario no encontrado" });
    }
} catch (error) {
    console.error("Error al eliminar usuario:", error);
    res.status(500).json({ message: "Error al eliminar usuario" });
}
};

const actualizarUsuario = async (req, res) => {
try {
    const { id } = req.params;
    const { nombre, email, contrasena, numero_cuenta, tipo, saldo } = req.body;

    const connection = await getConnection();

    const [result] = await connection.query(
    `UPDATE usuarios 
    SET nombre = ?, email = ?, contrasena = ?, numero_cuenta = ?, tipo = ?, saldo = ?
    WHERE id = ?`,
    [nombre, email, contrasena, numero_cuenta, tipo, saldo, id]
    );

    if (result.affectedRows > 0) {
    res.json({ message: "Usuario actualizado correctamente" });
    } else {
    res.status(404).json({ message: "Usuario no encontrado" });
    }
} catch (error) {
    console.error("Error al actualizar usuario:", error);
    res.status(500).json({ message: "Error al actualizar usuario" });
}
};



export const methodsUsers = {
    createUser,
    getUsers,
    deleteUser,
    actualizarUsuario

}