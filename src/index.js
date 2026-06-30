import app from "./app.js";

const main = ()=>{
    app.listen(app.get("port"))
    console.log("servidor escuchado", app.get("port"))
}

main()