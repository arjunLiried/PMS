import dotenv from "dotenv"
import fs from "fs"
import path from "path"
import * as functions from "../_config/functions.js"
import moment from "moment";
dotenv.config();

// ------------------------------------------------------------------------------
// View Profile
// ------------------------------------------------------------------------------

export const ProfileView = async (req, res) => {
  var getdata = req.query;
  try {
    var conn = await functions.connectDB();
    if(!conn){  return functions.dynamic_page_db_error_message(res); }
    const loginuserinfo = await functions.checkLoginAndGetUserInfo(req, conn);
    if(!loginuserinfo){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.dynamic_page_login_fail_message(res); 
    }
          
    var sql = `SELECT a.id, a.name, a.address, a.email, a.phone, b.name as perm_name, b.perm, a.jdate, a.rdate, a.status FROM user AS a, user_permission_group AS b WHERE a.del = 0 AND b.del = 0 AND a.permid = b.id AND a.id='`+loginuserinfo.id+`' `;
    const [rows] = await conn.query(sql);
    if(rows.length > 0){ }else{
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return res.status(200).send(functions.dynamicErrorMessage("User not found.!"));
    }
    var details = rows[0];
    // details.perm = JSON.parse(details.perm).map(String);
    
    // var sql = "SELECT id, name, action FROM user_permission_list WHERE del=0 AND id IN (?) ORDER BY name, action ";
    // const [rows2] = await conn.query(sql, [details.perm]);
    
    // var permission_list = {};
    // rows2.forEach( row => {
    //   permission_list[row.id]=row.name+' : '+row.action;
    // })
    
    // details.permlist = [];
    // for (const key in permission_list) {
    //   if (permission_list.hasOwnProperty(key)) {
    //     if(details.perm.includes(key)){
    //       details.permlist.push(permission_list[key]);
    //     }
    //   }
    // }
    // details.permstring = details.permlist.join(",<br>");
    
    var table_data_array = {
      "Name": details.name,
      "Address": details.address || "--",
      "Username/Email": details.email,
      "Phone": details.phone || "--",
      "Permission": details.perm_name,
      "Joined On": details.jdate ? moment(details.jdate).format("DD/MM/YYYY"):"",
      "Status": details.status,
    }
    
    const main_divid = "my_data_table_1_main_item_categoryres_main";
    const outer_divid = "my_data_table_1_main_item_categoryres_outer";

    var table_row_attr = { class: "" };
    var table_label_attr = { class: " text-end w-110p " };
    var table_value_attr = { class: " text-start fw-bold " };
    const table_data={
      "type": 1,
      "title": "My Profile",
      "title-class": "h4 fw-bold col-12 text-start mt-3 pt-2 mb-3",
      'outer-div': outer_divid,
      'main-div': main_divid,
      "class": " align-middle table-sm table-hover table-bordered mb-0 overflow-hidden",
      "hide-hide-btn": true,
      "value": [],
    };

    Object.keys(table_data_array).forEach(key => {
      table_data['value'].push({
          attr: table_row_attr,
          "label": {"value": key, "attr": table_label_attr},
          "value": {"value": table_data_array[key], "attr": table_value_attr},
        })
    });
    

    var html = `
      <div class="col-12 px-3 bg-white rounded border_radius_10px">
        <div class="container-fluid">
          <div class="row" id="` + main_divid + `">
            <div class="col-md-12 pb-3 pt-0 me-auto" style="max-width: 800px;" id="` + outer_divid + `">
            </div>
          </div>
          <div class="row">
            <div class="col-md-12 pb-3 pt-1 me-auto" style="max-width: 800px;">
              <button class="btn btn-sm btn-warning me-2 mb-2" onclick="create_lbs5_form_url('pages/settings/user_profile/change_password/form')"><i class="fas fa-key"></i> Change Password</button>
              <button class="btn btn-sm btn-danger me-2 mb-2" onclick="create_lbs5_form_url('pages/settings/user_profile/reset_password/form')"><i class="fas fa-refresh"></i> Reset Password</button>
            </div>
          </div>
        </div>
      </div>
      <script>
      var table_data = `+JSON.stringify(table_data, null, 2)+`;
      create_bs_table(table_data);
      </script>
    `;

    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    return res.status(200).send(html);
  }catch (error) {
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    res.status(500).send(functions.dynamicErrorMessage(error.message));
  }
}

// ------------------------------------------------------------------------------
// Change Password from
// ------------------------------------------------------------------------------
export const ChangePasswordForm = async (req, res) => {
  var getdata = req.query;
  try {
    var conn = await functions.connectDB(); if(!conn){  return functions.form_create_db_error_message(res); }
    const loginuserinfo = await functions.checkLoginAndGetUserInfo(req, conn);
    if(!loginuserinfo){ 
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_create_login_fail_message(res); 
    }   

    const formdata={
      "method": "html",
      "type": "",
      "div-id": "modalformdivid",
      "modal": true,
      "form-id": 1000,
      "show-footer": false,
      'modal-dialog-class': 'modal-xl',	
      'modal-content-class': '',
      "form-attr": { "action": "pages/settings/user_profile/change_password/action", "class": "p-1 row", },
      "title": { "tag": "", "html": "Change Password", "attr": { "class": "fw-bold h6 text-center pt-1 pb-0 my-0" } },
      "sub-title": { "tag": "", "html": "", "attr": [] },
      "items": [
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Current Password", "attr": { "class": "small input-group-text w-140p" } },
            "2": { "tag": "input", "attr": { "type": "text", "name": "pwd", "placeholder": "Enter current password..", "class": "form-control", "required": "required"} }
          }
        },
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "New password", "attr": { "class": "small input-group-text w-140p" } },
            "2": { "tag": "input", "attr": { "type": "text", "name": "npwd", "placeholder": "Enter new password..", "class": "form-control", "required": "required", "id": "check_change_password_entry_string_1", "onkeyup": "check_change_password_entry_string()", "onchange": "check_change_password_entry_string()", } }
          }
        },
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Confirm password", "attr": { "class": "small input-group-text w-140p" } },
            "2": { "tag": "input", "attr": { "type": "password", "name": "cpwd", "placeholder": "Confirm new password..", "class": "form-control", "required": "required", "id": "check_change_password_entry_string_2", "onkeyup": "check_change_password_entry_string()", "onchange": "check_change_password_entry_string()", } }
          }
        },     
        {
          "outer-attr": { "class": "col-12 mb-2 text-center pt-2" },
          "items": [
              { "tag": "button", "html": `<i class="fas fa-check"></i> Submit`, "attr": { "class": "btn btn-sm btn-success me-2 w-140p check_change_password_entry_string_submit", "type": "submit" } },
              { "tag": "button", "html": `<i class="fas fa-times"></i> Cancel`, "attr": { "class": "btn btn-sm btn-secondary me-2 w-140p", "type": "button", "data-bs-dismiss": "modal" } }
          ]
        },
        {
          "outer-attr": { "class": "d-none" },
          "items": {
            "1": { "tag": "script", "html": `
              function check_change_password_entry_string(){
                var x = $('#check_change_password_entry_string_1').val();
                var y = $('#check_change_password_entry_string_2').val();
                var btn = $('.check_change_password_entry_string_submit')
                if(x.length>=6 && x==y){
                  btn.removeClass('d-none');
                }else{
                  btn.addClass('d-none');
                }
              }
              check_change_password_entry_string();
              ` 
            },
          }
        },   
      ]
    };
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    res.status(201).json(formdata);
    // // await conn.end();
    return true;

  } catch (error) {
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    res.status(500).json({ success: false, message: "Server Error: " + error.message});
    return false;

  }
}


// ------------------------------------------------------------------------------
// Change Password Action
// ------------------------------------------------------------------------------
export const ChangePasswordAction = async (req, res) => {
  try {
    const conn = await functions.connectDB(); if (!conn) return functions.form_submit_db_error_message(res);
    const loginuserinfo = await functions.checkLoginAndGetUserInfo(req, conn);
    if (!loginuserinfo){
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_submit_login_fail_message(res);
    }

    const postdata = req.body;

    if (!postdata.pwd || !postdata.cpwd || !postdata.npwd) {
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return res.status(400).json({ success: false, message: "Please provide all fields" });
    }

    if (postdata.pwd != loginuserinfo.pass) {
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return res.status(400).json({ success: false, message: "Current password is wrong." });
    }
    
    if (postdata.cpwd != postdata.npwd) {
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return res.status(400).json({ success: false, message: "Confirming password failed." });
    }

    var sql = ` UPDATE user  SET pass = ? WHERE del=0 AND id = ? `;
    var values = [ postdata.cpwd, loginuserinfo.id ];
    await conn.query(sql, values);

    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    return res.status(201).json({  success: true,  message: "Updated successfully.<script>location.reload();</script>" });
  } catch (error) {
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    return res.status(500).json({ success: false, message: "Server Error: " + error.message });
  }
};


// ------------------------------------------------------------------------------
// Reset Password Form
// ------------------------------------------------------------------------------
export const ResetPasswordForm = async (req, res) => {
  var getdata = req.query;
  try {
    var conn = await functions.connectDB(); if(!conn){  return functions.form_create_db_error_message(res); }
    const loginuserinfo = await functions.checkLoginAndGetUserInfo(req, conn);
    if(!loginuserinfo){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_create_login_fail_message(res); 
    }
    if(loginuserinfo.phone.length >= 24){
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_create_error_msg(res, "Your phone number is not sufficient to reset password."); 
    }
    
    const formdata={
      "method": "html",
      "type": "",
      "div-id": "modalformdivid",
      "modal": true,
      "form-id": 1000,
      "show-footer": false,
      // 'modal-dialog-class': 'modal-md',	
      'modal-content-class': '',
      "form-attr": { "action": "pages/settings/user_profile/reset_password/action", "class": "p-1", },
      "title": { "tag": "", "html": "Reset Password", "attr": { "class": "fw-bold h6 text-center pt-1 pb-0 my-0" } },
      "sub-title": { "tag": "", "html": "", "attr": [] },
      "items": [
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "items": {
            "1": { "tag": "", "html": "Are you sure want to reset password?", "attr": { "class": "col-12 mb-4" } },
          }
        },
        {
          "outer-attr": { "class": "col-12 mb-2 text-center pt-2" },
          "items": [
              { "tag": "button", "html": `<i class="fas fa-refresh"></i> Reset`, "attr": { "class": "btn btn-sm btn-danger me-2 w-140p", "type": "submit" } },
              { "tag": "button", "html": `<i class="fas fa-times"></i> Cancel`, "attr": { "class": "btn btn-sm btn-secondary me-2 w-140p", "type": "button", "data-bs-dismiss": "modal" } }
          ]
        }
      ]
    };
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    return res.status(201).json(formdata);
  } catch (error) {
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    return res.status(500).json({ success: false, message: "Server Error: " + error.message});
  }
}

// ------------------------------------------------------------------------------
// Reset Password Action
// ------------------------------------------------------------------------------
export const ResetPasswordAction = async (req, res) => {

  try {
    var conn = await functions.connectDB(); if(!conn){  return functions.form_submit_db_error_message(res); }
    const loginuserinfo = await functions.checkLoginAndGetUserInfo(req, conn);
    if(!loginuserinfo){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_submit_login_fail_message(res); 
    }
      
    var sql = `UPDATE user  SET pass = phone WHERE del=0 AND id = ? AND phone IS NOT NULL`;
    var values = [ loginuserinfo.id];
    await conn.query(sql, values);
    
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    return res.status(201).json({ success: true, message: "Updated successfully.<script>location.reload();</script>"});
  } catch (error) {
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    return res.status(500).json({ success: false, message: "Server Error: " + error.message});
  }
}