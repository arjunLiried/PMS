import express from "express";
import dotenv from "dotenv"
import path from "path"
import cors from "cors"
import cookieParser  from "cookie-parser"

import _main_pagesRoutes from "./appsrc/_main_pages/main.route.js"
import settingsRoutes from "./appsrc/settings/main.route.js"

const app = express();
const PORT = process.env.PORT || 8080;
const __dirname = path.resolve();

dotenv.config();

app.use(express.json());
app.use(cors());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));


/* App under update message start
app.get('/', (req, res) => {
  res.send('This app under updation. Will be back shortly');
});
app.use((req, res) => {
  res.redirect('/');
});
// App under update message end */



app.use("/", _main_pagesRoutes);
app.use("/pages/settings", settingsRoutes);


app.use(express.static(path.join(__dirname, "/static")));

app.use((req, res, next) => {
  res.status(404).redirect('/404.html'); // Redirect to a custom error page
});


app.listen(PORT, ()=>{
  console.log("Server started at http://localhost:"+PORT);
});

