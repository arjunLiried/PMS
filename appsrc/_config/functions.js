import mysql from "mysql2/promise"
import cookieParser  from "cookie-parser"
import moment from "moment";

import { Storage } from "@google-cloud/storage";
import crypto from "crypto";


export const randomFilename = (originalname) => {
  const ext = originalname.split(".").pop();
  const id = Date.now().toString()+"-"+crypto.randomBytes(16).toString("hex");
  return `${id}.${ext}`;
};

const storage = new Storage();
export const uploadToGCS = async (buffer, mimetype, originalname) => {
  const bucket = storage.bucket(process.env.GCP_BUCKET_NAME);

  const filename = "userupload/"+randomFilename(originalname);
  const file = bucket.file(filename);

  await file.save(buffer, {
    resumable: false,
    gzip: true,
    contentType: mimetype,
  });

  return {
    filename,
    url: `https://storage.googleapis.com/${process.env.GCP_BUCKET_NAME}/${filename}`,
  };
};

export const closeDB = async (conn)=>{
  if(conn){
    try {
      await conn.end();
      // console.log('MYSQL connection closed.');
    } catch (error) {
      console.log( `Error closing DB:: ${error.message}`);
    }
  }
}

export const connectDB = async () => {
  try {
    var connsettLocal={
      connectionLimit: 10, 
      host: process.env.MYSQL_LOCAL_CONN_HOST,
      user: process.env.MYSQL_LOCAL_CONN_UNAME,
      password: process.env.MYSQL_LOCAL_CONN_PASS,
      database: process.env.MYSQL_LOCAL_DB_NAME,
      dateStrings: true
    }
    var connsettGCloud={
      connectionLimit: 10, 
      socketPath: process.env.MYSQL_CLOUD_CONN_STRING,
      user: process.env.MYSQL_CLOUD_CONN_UNAME,
      password: process.env.MYSQL_CLOUD_CONN_PASS,
      database: process.env.MYSQL_CLOUD_DB_NAME,
      dateStrings: true
    }
    var connsett=connsettGCloud;
    if(process.env.NODE_ENV == "Development"){
      connsett=connsettLocal;
    }
    // console.log(connsett);
    const conn = await mysql.createPool(connsett);
    // console.log(`MYSQL Connected DB: ${connsett.database}`);
    return conn;
    // return "Connected Database";
  } catch (error) {
    console.log( `Error: ${error.message}`);
    return false;
    // return "Not able to connect to database";
  }
}

export const dynamicErrorMessage = (errormsg)=>{
  return `  
  <div class="row">
    <div class="col-md-12 grid-margin transparent">
      <div class="row">
        <div class="col-md-12 stretch-card transparent">
          <div class="card card-light-danger">
            <div class="card-body">
              <p class="mb-4">Error</p>
              <p>`+errormsg+`</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  `;
}

export const normalizeToArray = (data)=>{
  return Array.isArray(data) ? data : [data];

}

export const errorMessage = (errormsg)=>{
  var msg=JSON.parse(process.env.SERVER_DEFAULT_ERROR)
  msg['errorInfo']= errormsg;
  return JSON.stringify(msg);
}

export const setcookie = (res, jsondata, keep)=>{
  const cookiestring = encodeCookie(jsondata);
  var opt= { httpOnly: true, maxAge: 365*24*60*60*1000 } ; 
  if(!keep){ opt={ httpOnly: true};}
  res.cookie(process.env.COOKIE_NAME, cookiestring, opt);
  return true;
}

export const getcookie = (req)=>{
  const user = req.cookies[process.env.COOKIE_NAME];
  if(!user){ return false; }
  return decodeCookie(user);
}

export const deleteCookie = (res)=>{
  res.clearCookie(process.env.COOKIE_NAME);
  return true;
}

export const encodeCookie = (jsondata) => {
  const jsonString = JSON.stringify(jsondata);
  const hexString = Buffer.from(jsonString, 'utf8').toString('hex');
  return hexString;
}

export const decodeCookie = (hexString) => {
  const hexData = Buffer.from(hexString, 'hex').toString('utf8');
  const jsonString = hexData.toString('utf8');
  const jsondata = JSON.parse(jsonString);
  return jsondata;
}

export const dynamic_page_db_error_message = (res)=>{
  return res.status(500).send(dynamicErrorMessage("Unable to connect to database."));
}
export const dynamic_page_login_fail_message = (res)=>{
  return res.status(500).send(dynamicErrorMessage("Please login to continue.<script>setTimeout(function() { location.reload();}, 2000); </script>"));
}
export const dynamic_page_permission_fail_message = (res)=>{
  return res.status(500).send(dynamicErrorMessage("You are not permitted to view this page."));
}

export const form_create_db_error_message = (res)=>{
  return form_create_error_msg(res, "Unable to connect to database.");
}
export const form_create_login_fail_message = (res)=>{
  return form_create_error_msg(res, "Please login to continue.<script>setTimeout(function() { location.reload();}, 2000); </script>");
}
export const form_create_permission_fail_message = (res)=>{
  return form_create_error_msg(res, "You are not permitted to view this form.");
}

export const form_submit_db_error_message = (res)=>{
  return res.status(500).json({ success: false, message: "Unable to connect to database"}); 
}
export const form_submit_login_fail_message = (res)=>{
  return res.status(500).json({ success: false, message: "Please login to continue.<script>setTimeout(function() { location.reload();}, 2000); </script>"});
}
export const form_submit_permission_fail_message = (res)=>{
  return res.status(500).json({ success: false, message: "You are not permitted to submit this form."}); 
}

export const form_create_error_msg = (res, msg)=>{
  const formdatax={ 
    "method": "html",
    "type": "",
    "div-id": "modalformdivid",
    "modal": true,
    "form-id": 1000,
    "show-footer": false,
    // 'modal-dialog-class': 'modal-md',	
    'modal-content-class': '',
    "form-attr": { "action": "#", "class": "p-1", },
    "title": { "tag": "", "html": "Error Info", "attr": { "class": "fw-bold h6 text-center pt-1 pb-0 my-0" } },
    "sub-title": { "tag": "", "html": "", "attr": [] },
    "items": [
      {
        "outer-attr": { "class": "col-12 mb-2" },
        "inner-attr": { "class": "alert alert-danger" },
        "items": {
          "1": { "tag": "", "html": msg, "attr": { "class": "col-12" } },
        }
      },
      {
        "outer-attr": { "class": "col-12 mb-2 text-center pt-2" },
        "items": [
            { "tag": "button", "html": `<i class="fas fa-times"></i> Close`, "attr": { "class": "btn btn-sm btn-secondary me-2 w-140p", "type": "button", "data-bs-dismiss": "modal" } }
        ]
      }
    ]
  };
  res.status(201).json(formdatax);
  return false;
}

export const checkLoginAndGetUserInfo = async (req, conn)=>{
  const usercookie = getcookie(req);
  if(!usercookie){ return false;}
  if(Object.keys(usercookie).length!=12){ return false}
  try {
    var sql = "SELECT a.id, a.name, a.address, a.email, a.pass, a.phone, a.permid, a.jdate AS joiningdate, b.perm FROM user as a, user_permission_group as b WHERE a.del=0 AND b.del=0 AND a.permid=b.id AND a.status='Active' AND a.id = ? AND a.email = ? AND a.pass = ?  ";
    var values = [usercookie[1], usercookie[2], usercookie[3]];    
    const [rows] = await conn.query(sql, values);
    if(rows.length == 0){  return false; }
    var userinfo=rows[0];
    userinfo['perm']=JSON.parse(userinfo['perm']);
    return userinfo;    
  } catch (error) {    
    return false;
  }
}

export const check_user_permission = (usercheck, x) => {
  var returnx = false; 
  if(usercheck.perm){
    if(Array.isArray(usercheck.perm)){
      const permissionlist = usercheck.perm.map(Number);
      if(Array.isArray(x)){
        const availablepermissions = x.map(Number);
        availablepermissions.forEach((permid) => {
          if (permissionlist.includes(permid)) {
            returnx = true;
          }
        });
      }else if (permissionlist.includes(x)) {
        returnx = true;
      }
    }
  }
  return returnx;
}

export const convert_string_to_array = (x) => {
  if(x==""){
    var x = [""];
  }
  if(!Array.isArray(x)){
    var x = [x];
  }
  return x;
}

export const get_month_list = () => {
  var monthlist = [
    { "k": "01", "v": "January" },
    { "k": "02", "v": "February" },
    { "k": "03", "v": "March" },
    { "k": "04", "v": "April" },
    { "k": "05", "v": "May" },
    { "k": "06", "v": "June" },
    { "k": "07", "v": "July" },
    { "k": "08", "v": "August" },
    { "k": "09", "v": "September" },
    { "k": "10", "v": "October" },
    { "k": "11", "v": "November" },
    { "k": "12", "v": "December" }
  ];
  monthlist.forEach((v, i) => {
    if(v.k == moment().format("MM")){
      v['selected']=true;
    }
    monthlist[i]=v;
  });
  return monthlist;
} 
export const getitem_per_page_list = (selected=10)=>{
  var item_per_page_list = [
    { "k": 5, "v": 5 },
    { "k": 10, "v": 10},
    { "k": 20, "v": 20},
    { "k": 50, "v": 50 },
    { "k": 100, "v": 100 },
    { "k": 250, "v": 250 },
    { "k": 500, "v": 500 },
    { "k": 1000, "v": 1000 },
    { "k": 2000, "v": 2000 },
    { "k": 5000, "v": 5000 },
  ];
  Object.keys(item_per_page_list).forEach(k => {
    const v=item_per_page_list[k];
    if(selected==v["k"]){
      item_per_page_list[k]["selected"]=true;
    }
  });
  return item_per_page_list;
}

export const get_year_list = () => {
  var currentYear = new Date().getFullYear();
  var startYear = currentYear - 10;
  var endYear = currentYear + 10;
  const yearlist = [];
  yearlist.push({ "k": "", "v": "-- ALL --" });
  for (var year = startYear; year <= endYear; year++) {
    var temp = { "k": year.toString(), "v": year.toString() }
    if(year.toString() == moment().format("YYYY")){
      temp['selected']=true;
    }
    yearlist.push(temp);
  }
  return yearlist;
}



