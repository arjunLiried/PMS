import dotenv from "dotenv"
import fs from "fs"
import path from "path"
import * as functions from "../_config/functions.js"
import moment from "moment";
dotenv.config();

// ------------------------------------------------------------------------------
// Search Top - Form
// ------------------------------------------------------------------------------

const current_page_search_formid = 2;
const current_page_search_fn = "lbs5_search("+current_page_search_formid+", 1)";
const current_page_search_back_fn = "lbs5_search_item_back("+current_page_search_formid+")";

export const SearchForm = async (req, res) => {
  var getdata = req.query;
  try {
    var conn = await functions.connectDB(); if(!conn){  return functions.dynamic_page_db_error_message(res); }
    const loginuserinfo = await functions.checkLoginAndGetUserInfo(req, conn);
    if(!loginuserinfo){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); } 
      return functions.dynamic_page_login_fail_message(res); 
    }
    if(!functions.check_user_permission(loginuserinfo, [1])){   
      if (typeof conn !== 'undefined') { functions.closeDB(conn); } 
      return functions.dynamic_page_permission_fail_message(res); 
    }

    const [user_permission_groupRows] = await conn.query("SELECT id, name FROM user_permission_group WHERE del = 0 ORDER BY name ASC");
    const user_permission_group_list = [ { k: "", v: "-- All --" },  ...user_permission_groupRows.map(row => ({ k: row.id, v: row.name })) ];

    const status_list = [ { "k": "", "v": "-- ALL --" }, { "k": "Active", "v": "Active", "selected": true }, { "k": "Inactive", "v": "Inactive" } ];
    
    var create_btn = {};
    if(functions.check_user_permission(loginuserinfo, 2)){
      create_btn = { "tag": "button", "html": `<i class="fas fa-square-plus"></i><span class="d-none d-sm-inline"> Add User</span>`, "attr": { "type": "button", "class": "btn btn-sm btn-primary me-2 mb-2", "onclick": "create_lbs5_form_url('pages/settings/user/create/form')" } };
    }

    const search_form = {
      "method": "html",
      "type": "search",
      "modal": false,
      "modal-dialog-class": "",
      "modal-content-class": "",
      "div-id": "search_form_div_"+current_page_search_formid,
      "form-id": current_page_search_formid,
      "form-attr": { "action": "pages/settings/user/search/result", "class": "row" },
      "title": { "tag": "", "html": "", "attr": [] },
      "sub-title": { "tag": "", "html": "", "attr": [] },
      "back-btn": { 
        "tag": "button", "attr": { "class": "btn btn-light btn-sm mb-2 mt-1", "onclick": current_page_search_back_fn },
        "html": '<i class="fas fa-arrow-left"></i> Back To Users List'
      },
      "items": [
        {
          "outer-attr": { "class": "col-12 col-sm-6 col-md-4 col-xl-3 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Search", "attr": { "class": "small input-group-text" } },
            "2": { "tag": "input", "attr": { "type": "text", "name": "search", "placeholder": "Enter search key..", "class": "form-control form-control-sm", "onchange": current_page_search_fn } }
          }
        },
        {
          "outer-attr": { "class": "col-12 col-sm-6 col-md-4 col-xl-3 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Permission", "attr": { "class": "small input-group-text" } },
            "2": { "tag": "select", "attr": { "class": "form-select form-select-sm selectpicker_form_search", "onchange": current_page_search_fn, "name": "user_permission_group_id" ,"multiple":"multiple"}, "option": user_permission_group_list }
          }
        },
        {
          "outer-attr": { "class": "col-12 col-sm-6 col-md-4 col-xl-3 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Status", "attr": { "class": "small input-group-text" } },
            "2": { "tag": "select", "attr": { "class": "form-select form-select-sm selectpicker_form_search", "onchange": current_page_search_fn, "name": "status" }, "option": status_list }
          }
        },
        {
        "outer-attr": { "class": "col-12 col-sm-6 col-md-4 col-xl-3 mb-3" },
        "inner-attr": { "class": "input-group input-group-sm" },
        "items": {
          "1": { "tag": "", "html": "Items Per Page", "attr": { "class": "small input-group-text" } },
          "2": { "tag": "select", "attr": { "class": "form-select form-select-sm selectpicker_form_search", "onchange": current_page_search_fn, "name": "items_per_page" }, "option": functions.getitem_per_page_list() }
        }
      },

        {
          "outer-attr": { "class": "col-12 mb-1" },
          "items": [
            create_btn,
            { "tag": "button", "html": `<i class="fas fa-search"></i><span class="d-none d-sm-inline"> Refresh</span>`, "attr": { "type": "button", "class": "btn btn-sm btn-outline-success me-2 mb-2", "onclick": current_page_search_fn } },
            { "tag": "button", "html": `<i class="fas fa-circle-xmark"></i><span class="d-none d-sm-inline"> Reset</span>`, "attr": { "type": "button", "class": "btn btn-sm btn-outline-danger me-2 mb-2", "onclick": "liri_skydash_create_menu_sidebar_select('5000', '2000')" } },
            { "tag": "button", "html": `<i class="fas fa-print"></i><span class="d-none d-sm-inline"> Print</span>`, "attr": { "type": "button", "class": "btn btn-sm btn-outline-dark me-2 mb-2", "onclick": "window.print()" } },
          ]
        }
      ]
    }
    
    var html = `
      <div id="row"><div class="col-12 px-2" id="search_form_div_`+current_page_search_formid+`"></div></div>
      <script>
      var search_form = `+JSON.stringify(search_form, null, 2)+`;
      create_lbs5_form(search_form);
      </script>
    `;
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    res.status(200).send(html);
  }catch (error) {
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    res.status(500).send(functions.dynamicErrorMessage(error.message));
  }
}

// ------------------------------------------------------------------------------
// Get search result
// ------------------------------------------------------------------------------

export const SearchResult = async (req, res) => {
  var getdata = req.query;
  try {
    var conn = await functions.connectDB(); if(!conn){  return functions.dynamic_page_db_error_message(res); }
    const loginuserinfo = await functions.checkLoginAndGetUserInfo(req, conn);
    if(!loginuserinfo){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.dynamic_page_login_fail_message(res); 
    }
    if(!functions.check_user_permission(loginuserinfo, [57])){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.dynamic_page_permission_fail_message(res); 
    }
       
    const items_per_page = Number(getdata.items_per_page) || 10;
    var page = 1; if(getdata.page){ page = Number(getdata.page); if(page>0){}else{ page = 1; } }
    
    var sql_query = `
      FROM user AS a
      JOIN user_permission_group AS b ON a.permid = b.id
      WHERE a.del = 0 AND b.del = 0
    `;

    if (getdata.search && getdata.search !== "") {
      sql_query += ` AND a.name LIKE '%${getdata.search.replace(/'/g, "")}%' `;
    }

    if (getdata.status && getdata.status !== "") {
      sql_query += ` AND a.status = '${getdata.status.replace(/'/g, "")}' `;
    }
    if (getdata.user_permission_group_id && getdata.user_permission_group_id !== "") {
      sql_query += ` AND a.permid = '${getdata.user_permission_group_id.replace(/'/g, "")}' `;
    }

    sql_query += ` ORDER BY a.name ASC `;

    var sql = "SELECT COUNT(*) as count " + sql_query;
    const [rows1] = await conn.query(sql);
    const total_no_of_items = rows1[0].count;

    sql_query += " LIMIT " + (page-1)*items_per_page + ", " + items_per_page + " ";
    var sql = "SELECT a.id, a.name, a.address, a.email, a.phone, b.name as perm, a.jdate, a.rdate, a.status " + sql_query;
    const [rows] = await conn.query(sql);
    
    const main_divid = "my_data_table_"+current_page_search_formid+"_main_item_categoryres_main";
    const outer_divid = "my_data_table_"+current_page_search_formid+"_main_item_categoryres_outer";

    var total_pages = 0; if(items_per_page>0){ total_pages = Math.ceil(total_no_of_items/items_per_page); }

    const table_data={
      "type": 2,
      "cols": 10,
      "title": "User List",
      "title-class": "h4 fw-bold col-12 text-center mt-3 mb-0",
      'outer-div': outer_divid,
      'main-div': main_divid,
      "class": " align-middle table-sm table-hover table-bordered mb-0 rounded-top-2 overflow-hidden",
      "hide-hide-btn": true,
      "search_form_id": current_page_search_formid,
      "current_page": page,
      "total_no_pages": total_pages,
      "download-xlsx": true,
      "thead": [
        {
          attr: { class: "table-dark table-header-bg align-middle fw-bold" },
          0: { value: "Sl No", attr: { class: " text-center w-60p " } },
          1: { value: "Name", attr: { class: " text-center " } },
          2: { value: "Address", attr: { class: " text-center " } },
          3: { value: "Email/Username", attr: { class: " text-center " } },
          4: { value: "Phone", attr: { class: " text-center " } },
          5: { value: "Permission Group", attr: { class: " text-center " } },
          6: { value: "Joining Date", attr: { class: " text-center " } },
          7: { value: "Resign Date", attr: { class: " text-center " } },
          8: { value: "Status", attr: { class: " text-center " } },
          9:{ value: "Action", attr: { class: " text-center w-80p d-print-none " } },
        },
      ],
      "tbody": {}
    };

    var i=(page-1)*items_per_page;
    var edit_permission = functions.check_user_permission(loginuserinfo, 3);
    var delete_permission = functions.check_user_permission(loginuserinfo, 4);
    rows.forEach( row => {
      i++;
      var edit_btn = '';
      if(edit_permission){
        edit_btn = `<i class="fas fa-edit pointer text-warning mx-1 mb-1" onclick="create_lbs5_form_url('pages/settings/user/edit/form/`+row.id+`')"></i>`;
      }
      if(delete_permission && row.id !=1){
        edit_btn += `<i class="fas fa-trash pointer text-danger mx-1 mb-1" onclick="create_lbs5_form_url('pages/settings/user/delete/form/`+row.id+`')"></i>`;
      }
      // edit_btn += `<i class="fas fa-eye pointer text-primary mx-1 mb-1" onclick="lbs5_search_item_load(`+current_page_search_formid+`, 'pages/settings/user_profile/profile/view')"></i>`;

      table_data["tbody"][i] = {
        0: { value: i, attr: { class: " text-center " } },
        1: { value: row.name, attr: { class: " text-center " } },
        2: { value: row.address ? row.address : "", attr: { class: " text-center " } },
        3: { value: row.email, attr: { class: " text-center " } },
        4: { value: row.phone ? row.phone : "", attr: { class: " text-center " } },
        5: { value: row.perm, attr: { class: " text-center " } },
        6: { value: row.jdate ? moment(row.jdate).format("DD/MM/YYYY"):"", attr: { class: " text-center " } },
        7: { value: row.rdate ? moment(row.rdate).format("DD/MM/YYYY"):"", attr: { class: " text-center " } },
        8: { value: row.status, attr: { class: " text-center " } },
        9: { value: edit_btn, attr: { class: " text-center d-print-none " } },
      };
    });	 

    var html = `
      <div class="row" id="` + main_divid + `"><div class="col-md-12 pb-3 pt-1" id="` + outer_divid + `"></div></div>
      <script>
      var table_data = `+JSON.stringify(table_data, null, 2)+`;
      create_bs_table(table_data);
      </script>
    `;
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    res.status(200).send(html);
  }catch (error) {
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    res.status(500).send(functions.dynamicErrorMessage(error.message));
  }
}

// ------------------------------------------------------------------------------
// Create from
// ------------------------------------------------------------------------------
export const CreateForm = async (req, res) => {
  var getdata = req.query;
  try {
    var conn = await functions.connectDB(); if(!conn){  return functions.form_create_db_error_message(res); }
    const loginuserinfo = await functions.checkLoginAndGetUserInfo(req, conn);
    if(!loginuserinfo){ 
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_create_login_fail_message(res); 
    }
    if(!functions.check_user_permission(loginuserinfo, [2])){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_create_permission_fail_message(res); 
    }
    
    var status_list = [
      { "k": "Active", "v": "Active", "selected": true },
      { "k": "Inactive", "v": "Inactive"}
    ];

    const [permRows] = await conn.query("SELECT id, name FROM user_permission_group WHERE del = 0 ORDER BY name ASC");
    const permOptions = [{ k: '', v: '-- Select --' }, ...permRows.map(p => ({ k: p.id, v: p.name }))];    
    
    const formdata={
      "method": "html",
      "type": "",
      "div-id": "modalformdivid",
      "modal": true,
      "form-id": 1000,
      "show-footer": false,
      'modal-dialog-class': 'modal-xl',	
      'modal-content-class': '',
      "form-attr": { "action": "pages/settings/user/create/action", "class": "p-1 row", },
      "title": { "tag": "", "html": "Create User", "attr": { "class": "fw-bold h6 text-center pt-1 pb-0 my-0" } },
      "sub-title": { "tag": "", "html": "", "attr": [] },
      "items": [
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Name", "attr": { "class": "small input-group-text w-140p" } },
            "2": { "tag": "input", "attr": { "type": "text", "name": "name", "placeholder": "Enter details..", "class": "form-control", "required": "required", "value": "" } }
          }
        },
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Address", "attr": { "class": "small input-group-text w-140p" } },
            "2": { "tag": "input", "attr": { "type": "text", "name": "address", "placeholder": "Enter details..", "class": "form-control", "value": "" } }
          }
        },        
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Username", "attr": { "class": "small input-group-text w-140p" } },
            "2": { "tag": "input", "attr": { "type": "text", "name": "email", "placeholder": "Enter details..", "class": "form-control", "required": "required", "value": "" } }
          }
        },
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Password", "attr": { "class": "small input-group-text w-140p" } },
            "2": { "tag": "input", "attr": { "type": "text", "name": "pass", "placeholder": "Enter details..", "class": "form-control", "required": "required", "value": "" } }
          }
        },
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Phone", "attr": { "class": "small input-group-text w-140p" } },
            "2": { "tag": "input", "attr": { "type": "text", "name": "phone", "placeholder": "Enter details..", "class": "form-control", "value": "" } }
          }
        },        
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Joined On", "attr": { "class": "small input-group-text w-140p" } },
            "2": { "tag": "input", "attr": { "type": "date", "name": "jdate", "placeholder": "Enter details..", "class": "form-control", "required": "required", "value": "" } }
          }
        },
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Permission Group", "attr": { "class": "small input-group-text w-140p" } },
            "2": { "tag": "select", "attr": { "class": "form-select form-select-sm", "name": "perm", "required": "required" }, "option": permOptions , "required": "required",}
          }
        },
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Status", "attr": { "class": "small input-group-text w-140p" } },
            "2": { "tag": "select", "attr": { "class": "form-select form-select-sm", "name": "status" }, "option": status_list } 
          }
        },        
        {
          "outer-attr": { "class": "col-12 mb-2 text-center pt-2" },
          "items": [
              { "tag": "button", "html": `<i class="fas fa-check"></i> Submit`, "attr": { "class": "btn btn-sm btn-success me-2 w-140p", "type": "submit" } },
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
// Create item
// ------------------------------------------------------------------------------
export const CreateAction = async (req, res) => {
  try {
    const conn = await functions.connectDB();
    if (!conn) return functions.form_submit_db_error_message(res);

    const loginuserinfo = await functions.checkLoginAndGetUserInfo(req, conn);
    if (!loginuserinfo){
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_submit_login_fail_message(res);
    }
    if (!functions.check_user_permission(loginuserinfo, [2])) {
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_submit_permission_fail_message(res);
    }

    const postdata = req.body;

    if (!postdata.name || !postdata.perm || !postdata.pass || !postdata.jdate) {
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return res.status(400).json({ success: false, message: "Please provide all fields" });
    }
    
    const sql = "INSERT INTO user (name, address, email, pass, phone, jdate, permid, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
    const values = [
      postdata.name,
      postdata.address || "",
      postdata.email,
      postdata.pass,
      postdata.phone || "",
      postdata.jdate,
      postdata.perm,
      postdata.status
    ];
    await conn.query(sql, values);

    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    return res.status(201).json({  success: true,  message: "Created successfully.<script>"+current_page_search_fn+"</script>"  });
  } catch (error) {
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    return res.status(500).json({ success: false, message: "Server Error: " + error.message });
  }
};

// ------------------------------------------------------------------------------
// Edit from
// ------------------------------------------------------------------------------
export const EditForm = async (req, res) => {
  var getdata = req.query;
  try {
    var conn = await functions.connectDB(); if(!conn){  return functions.form_create_db_error_message(res); }
    const loginuserinfo = await functions.checkLoginAndGetUserInfo(req, conn);
    if(!loginuserinfo){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_create_login_fail_message(res); 
    }
    if(!functions.check_user_permission(loginuserinfo, [3])){ 
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_create_permission_fail_message(res); 
    }

    const {id} = req.params;

    var sql = "SELECT * FROM user WHERE del=0 AND id = ? LIMIT 1 ";
    var values = [id];
    const [rowsd] = await conn.query(sql, values);
    if(rowsd.length > 0){ }else{
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_create_error_msg(res, "Item not found."); 
    }
    var data = rowsd[0];


    if(Number(id) == 1){
      var rdate_hide = " d-none " ;
      var status_list = [{ "k": "Active", "v": "Active", "selected": true }];
      var permOptions = [{ "k": 1, "v": "Main Admin", "selected": true }];
    }else{
      var rdate_hide = "";
      var status_list = [
        { "k": "Active", "v": "Active", "selected": data.status==="Active" },
        { "k": "Inactive", "v": "Inactive", "selected": data.status==="Inactive" }
      ];
      const [permRows] = await conn.query("SELECT id, name FROM user_permission_group WHERE del = 0 ORDER BY name ASC");
      var permOptions = [...permRows.map(p => ({ k: p.id, v: p.name, selected : Number(data.permid) === Number(p.id) }))];  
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
      "form-attr": { "action": "pages/settings/user/edit/action/"+id, "class": "p-1", "enctype": "multipart/form-data" },
      "title": { "tag": "", "html": "Update User", "attr": { "class": "fw-bold h6 text-center pt-1 pb-0 my-0" } },
      "sub-title": { "tag": "", "html": "", "attr": [] },
      "items": [
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Name", "attr": { "class": "small input-group-text w-140p" } },
            "2": { "tag": "input", "attr": { "type": "text", "name": "name", "placeholder": "Enter details..", "class": "form-control", "required": "required", "value": data.name } }
          }
        },
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Address", "attr": { "class": "small input-group-text w-140p" } },
            "2": { "tag": "input", "attr": { "type": "text", "name": "address", "placeholder": "Enter details..", "class": "form-control", "value": data.address || "" } }
          }
        },
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Username", "attr": { "class": "small input-group-text w-140p" } },
            "2": { "tag": "input", "attr": { "type": "text", "name": "email", "placeholder": "Enter details..", "class": "form-control", "required": "required", "value": data.email } }
          }
        },
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Password", "attr": { "class": "small input-group-text w-140p" } },
            "2": { "tag": "input", "attr": { "type": "text", "name": "pass", "placeholder": "Enter details..", "class": "form-control", "required": "required", "value": data.pass } }
          }
        },
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Phone", "attr": { "class": "small input-group-text w-140p" } },
            "2": { "tag": "input", "attr": { "type": "text", "name": "phone", "placeholder": "Enter details..", "class": "form-control", "value": data.phone || "" } }
          }
        },
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Joined On", "attr": { "class": "small input-group-text w-140p" } },
            "2": { "tag": "input", "attr": { "type": "date", "name": "jdate", "placeholder": "Enter details..", "class": "form-control", "required": "required", "value": data.jdate } }
          }
        },
        {
          "outer-attr": { "class": "col-12 mb-2"+rdate_hide },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Resigned On", "attr": { "class": "small input-group-text w-140p" } },
            "2": { "tag": "input", "attr": { "type": "date", "name": "rdate", "placeholder": "Enter details..", "class": "form-control", "value": data.rdate || "" } }
          }
        },
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Permission Group", "attr": { "class": "small input-group-text w-140p" } },
            "2": { "tag": "select", "attr": { "class": "form-select form-select-sm", "name": "perm", "required": "required" }, "option": permOptions }
          }
        },
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Status", "attr": { "class": "small input-group-text w-140p" } },
            "2": { "tag": "select", "attr": { "class": "form-select form-select-sm", "name": "status" }, "option": status_list,  "required": "required" } 
          }
        },
        {
          "outer-attr": { "class": "col-12 mb-2 text-center pt-2" },
          "items": [
              { "tag": "button", "html": `<i class="fas fa-check"></i> Update`, "attr": { "class": "btn btn-sm btn-success me-2 w-140p", "type": "submit" } },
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
// Edit item
// ------------------------------------------------------------------------------
export const EditAction = async (req, res) => {

  try {
    var conn = await functions.connectDB(); if(!conn){  return functions.form_submit_db_error_message(res); }
    const loginuserinfo = await functions.checkLoginAndGetUserInfo(req, conn);
    if(!loginuserinfo){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_submit_login_fail_message(res); 
    }
    if(!functions.check_user_permission(loginuserinfo, [3])){ 
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_submit_permission_fail_message(res); 
    }
      
    const {id} = req.params;
    var postdata = req.body;
      
    if(!id || Number(id) <= 0){
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return res.status(400).json({ success: false, message: "Invalid user ID." });
    }
    if(Number(id) == 1){ postdata.perm = 1; postdata.status = "Active"; postdata.rdate = ""; }

    if (!postdata.name || !postdata.perm || !postdata.pass || !postdata.jdate) {
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return res.status(400).json({ success: false, message: "Please provide all fields." });
    }

    var fileup = {
      "data": "No file upload"
    }
    if(req.file){
      fileup = await functions.uploadToGCS(
        req.file.buffer,
        req.file.mimetype,
        req.file.originalname
      );
    }

    var sql = ` UPDATE user  SET name = ?, address = ?, email = ?, pass = ?, phone = ?, permid = ?, jdate = ?, rdate = ?, status = ? WHERE del=0 AND id = ?  `;
    var values = [
      postdata.name,
      postdata.address,
      postdata.email,   
      postdata.pass,
      postdata.phone || "",
      postdata.perm,
      postdata.jdate,
      postdata.rdate || null,
      postdata.status,
      id
    ];
    await conn.query(sql, values);
    
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    return res.status(201).json({ success: true, message: "Updated successfully.<script>"+current_page_search_fn+"</script>"});
  } catch (error) {
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    return res.status(500).json({ success: false, message: "Server Error: " + error.message});
  }
}

// ------------------------------------------------------------------------------
// Delete from
// ------------------------------------------------------------------------------
export const DeleteForm = async (req, res) => {
  var getdata = req.query;
  try {
    var conn = await functions.connectDB(); if(!conn){  return functions.form_create_db_error_message(res); }
    const loginuserinfo = await functions.checkLoginAndGetUserInfo(req, conn);
    if(!loginuserinfo){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_create_login_fail_message(res); 
    }
    if(!functions.check_user_permission(loginuserinfo, [4])){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_create_permission_fail_message(res); 
    }

    const {id} = req.params;
      
    const formdata={
      "method": "html",
      "type": "",
      "div-id": "modalformdivid",
      "modal": true,
      "form-id": 1000,
      "show-footer": false,
      // 'modal-dialog-class': 'modal-md',	
      'modal-content-class': '',
      "form-attr": { "action": "pages/settings/user/delete/action/"+id, "class": "p-1", },
      "title": { "tag": "", "html": "Delete Details", "attr": { "class": "fw-bold h6 text-center pt-1 pb-0 my-0" } },
      "sub-title": { "tag": "", "html": "", "attr": [] },
      "items": [
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "items": {
            "1": { "tag": "", "html": "Are you sure want to delete item?", "attr": { "class": "col-12 mb-4" } },
          }
        },
        {
          "outer-attr": { "class": "col-12 mb-2 text-center pt-2" },
          "items": [
              { "tag": "button", "html": `<i class="fas fa-trash"></i> Delete`, "attr": { "class": "btn btn-sm btn-danger me-2 w-140p", "type": "submit" } },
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
// Delete item
// ------------------------------------------------------------------------------
export const DeleteAction = async (req, res) => {

  try {
    var conn = await functions.connectDB(); if(!conn){  return functions.form_submit_db_error_message(res); }
    const loginuserinfo = await functions.checkLoginAndGetUserInfo(req, conn);
    if(!loginuserinfo){ 
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_submit_login_fail_message(res); 
    }
    if(!functions.check_user_permission(loginuserinfo, [4])){ 
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_submit_permission_fail_message(res); 
    }
      
    const {id} = req.params;
      
    if(Number(id)>0){}else{
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return res.status(400).json({ success: false, message: "Please provide identification details."});
    }
    if(Number(id)==1){
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return res.status(400).json({ success: false, message: "You are not allowed to delete main admin."});
    }
      
    var sql = "UPDATE user SET del=1 WHERE del=0 AND id = ? ";
    var values = [id];
    await conn.query(sql, values);
    
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    return res.status(201).json({ success: true, message: "Deleted successfully.<script>"+current_page_search_fn+"</script>"});
  } catch (error) {
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    return res.status(500).json({ success: false, message: "Server Error: " + error.message});
  }
}