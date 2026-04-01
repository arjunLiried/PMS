import dotenv from "dotenv"
import fs from "fs"
import path from "path"
import * as functions from "../_config/functions.js"
dotenv.config();


// ------------------------------------------------------------------------------
// Get menu list
// ------------------------------------------------------------------------------
function get_liri_skydash_main_menu(){
  // Images and all static local files inside static folder. Change images for each project accordingly.
  return {
    "nav_main_menu_main_selected": "9500",
    "nav_main_menu_sub_selected": "1000",
    "search": "",
    "main_title": "OEN Project Management",
    "right_logo_url_wide": "images/logo_right_top_wide.svg",  // Optional
    "left_logo_url_wide": "images/logo_left_top_wide.svg",
    "left_logo_url_small": "images/logo_left_top_small.svg",
    "logout_onclick": "$(this).load('/userlogin/logout')",
    "menu_items": [
      {
        "id": 7000,
        "title": "Dashboard",
        "icon": "fas fa-chart-pie",
        "items": {
          "1": {
              "id": 1000,
              "permid": [1],
              "title": "My Dashboard",
              "top-title": "My Dashboard",
              "url": "pages/dashboard/search/form",
              "search": ""
          },
            "2": {
              "id": 2000,
              "permid": [2],
              "title": "Monthly Report",
              "top-title": "Monthly Report",
              "url": "pages/dashboard/search/form",
              "search": "redirectfrom=summary"
          },
          "3": {
              "id": 3000,
              "permid": [3],
              "title": "Assignments",
              "top-title": "Summary - Assignments",
              "url": "pages/dashboard/search/form",
              "search": ""
          },
          "4": {
              "id": 4000,
              "permid": [4],
              "title": "Maintenance",
              "top-title": "Summary - Maintenance",
              "url": "pages/dashboard/search/form",
              "search": ""
          },
        }
      },
      {
        "id": 9000,
        "title": "Settings",
        "icon": "fas fa-gear",
        "items": {
          "1": {
              "id": 1000,
              "permid": [49, 50, 51, 52],
              "title": "Activity",
              "top-title": "Settings - Activity",
              "url": "pages/settings/activity/search/form",
              "search": ""
          },
          "2": {
              "id": 2000,
              "permid": [57, 58, 59, 60],
              "title": "Users",
              "top-title": "Settings - Users",
              "url": "pages/settings/user/search/form",
              "search": ""
          },
          "3": {
              "id": 3000,
              "permid": [53, 54, 55, 56],
              "title": "Permission",
              "top-title": "Settings - Permission",
              "url": "pages/settings/user_permission_group/search/form",
              "search": ""
          },
        }
      },
      {
        "id": 9500,
        "title": "My Profile",
        "icon": "fas fa-user",
        "items": {
          "1": {
              "id": 1000,
              "permid": [0],
              "title": "Profile",
              "top-title": "User - Profile",
              "url": "pages/settings/user_profile/profile/view",
              "search": ""
          },
        }
      },
    ]
  };
}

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

  const userx = {
    "signedin": true,
    "name": loginuserinfo.name,
    "email": loginuserinfo.email,
    "permissions": loginuserinfo.perm,
  }

  var menu_items = get_liri_skydash_main_menu();
  const html = `
    <script>
      liri_skydash_main_menu = `+JSON.stringify(menu_items, null, 2)+`;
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
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    return res.status(500).json({ success: false, message: "Server Error: " + error.message});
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

// ------------------------------------------------------------------------------
// Login Page HTML
// ------------------------------------------------------------------------------

function getLoginPageHtml(){
  return ``;
}

// ------------------------------------------------------------------------------
// Home Page HTML
// ------------------------------------------------------------------------------


function getHomePageHtml(){
  return ``;
}