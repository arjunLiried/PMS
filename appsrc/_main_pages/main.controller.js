import dotenv from "dotenv"
import fs from "fs"
import path from "path"
import * as functions from "../_config/functions.js"
dotenv.config();

// ------------------------------------------------------------------------------
// Get list of items
// ------------------------------------------------------------------------------
export const createMenu = async (req, res) => {
  var conn = await functions.connectDB();
  if(!conn){ 
    return res.status(500).send("Unable to connect to database.");
  }
  const loginuserinfo = await functions.checkLoginAndGetUserInfo(req, conn);
  if(!loginuserinfo){ 
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    return functions.dynamic_page_db_error_message(res); 
  }

  // console.log(loginuserinfo)

  const userx = {
    "signedin": true,
    "name": loginuserinfo.name,
    "email": loginuserinfo.email,
    "permissions": loginuserinfo.perm,
  }

    const html = `
      <script>
        liri_skydash_user_info = `+JSON.stringify(userx)+`;
        liri_skydash_create_menu();
      </script>
    `;

    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    res.status(200).send(html);
}


// ------------------------------------------------------------------------------
// Get list of items
// ------------------------------------------------------------------------------
export const getHomePage = async (req, res) => {
  var conn = await functions.connectDB();
  if(!conn){ 
    return res.status(500).send("Unable to connect to database.");
  }
  const loginuserinfo = await functions.checkLoginAndGetUserInfo(req, conn);
  if(!loginuserinfo){ 
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    return res.redirect('/login'); 
  }
  fs.readFile('appsrc/_main_pages/home.html', 'utf8', (err, html) => {
    if (err) {
      console.error('Read error:', err);
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      res.status(500).send('Error loading HTML file');
      return;
    }
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    res.setHeader('Content-Type', 'text/html');
    res.send(html);
  });
}

// ------------------------------------------------------------------------------
// Create item
// ------------------------------------------------------------------------------
export const getLoginPage = async (req, res) => {
  var conn = await functions.connectDB();
  if(!conn){ 
    return res.status(500).send("Unable to connect to database.");
  }
  const loginuserinfo = await functions.checkLoginAndGetUserInfo(req, conn);
  if(loginuserinfo){ 
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    return res.redirect('/'); 
  }
  fs.readFile('appsrc/_main_pages/login.html', 'utf8', (err, html) => {
    if (err) {
      console.error('Read error:', err);
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      res.status(500).send('Error loading HTML file');
      return;
    }
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    res.setHeader('Content-Type', 'text/html');
    res.send(html);
  });
}

// ------------------------------------------------------------------------------
// Login Action
// ------------------------------------------------------------------------------
export const LoginAction = async (req, res) => {
  const postdata = req.body;
  
  if(!postdata.username || !postdata.password){
    return loginpageErrorMsg(res, "Please provide all fields.");
  }

  try {
    var conn = await functions.connectDB();
    if(!conn){ 
      return loginpageErrorMsg(res, "Unable to connect to database.");
    }

    var sql = "SELECT id, email, pass FROM user WHERE del=0 AND status='Active' AND email = ? AND pass = ? ";
    var values = [postdata.username, postdata.password];

    const [rows] = await conn.query(sql, values);
    
    if(rows.length == 0){ 
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return loginpageErrorMsg(res, "Username/Password you have entered is not correct.");
    }

    const userinfo=rows[0];
    const usercookie = {
      0: Math.random().toString(36).slice(2),
      1: userinfo.id,
      2: userinfo.email,
      3: userinfo.pass,
      4: Math.random().toString(36).slice(2),
      5: Math.random().toString(36).slice(2),
      6: Math.random().toString(36).slice(2),
      7: Math.random().toString(36).slice(2),
      8: Math.random().toString(36).slice(2),
      9: Math.random().toString(36).slice(2),
      10: Math.random().toString(36).slice(2),
      11: Math.random().toString(36).slice(2)
    };

    // // await conn.end();
    var keep = 0 ; if(postdata.keep){ keep=1;}
    if(functions.setcookie(res, usercookie, keep)){
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return res.status(201).json({ success: false, message: `
        <div class="col-12 alert alert-success my-4">Logged In.</div>
        <script>setTimeout(function() { window.open('/', '_self');}, 100); </script>`});
    }
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    return loginpageErrorMsg(res, "Unable to set cookie.");

  } catch (error) {
    console.log(error)

    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    res.status(500).json({ success: false, message: "Server Error: " + error.message});
    return false;

  }
}

export const loginpageErrorMsg = (res, msg)=>{
  return res.status(201).json({ success: false, message: `
    <div class="col-12 alert alert-danger my-4">
      `+msg+`
    </div>
    <script>setTimeout(function() { location.reload();}, 2000); </script>`});
}

// ------------------------------------------------------------------------------
// Logout Action
// ------------------------------------------------------------------------------
export const LogoutAction = async (req, res) => {
  if(functions.deleteCookie(res)){
    return res.status(200).send("Logged In.<script>window.open('/login', '_self')</script>");
  }
  res.status(200).json("Unable to clear cookie.<script>setTimeout(function() { location.reload();}, 2000); </script>");
}

