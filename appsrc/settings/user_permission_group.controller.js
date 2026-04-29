import dotenv from "dotenv"
import fs from "fs"
import path from "path"
import * as functions from "../_config/functions.js"
import { JSONCookie } from "cookie-parser";
dotenv.config();

// ------------------------------------------------------------------------------
// Get search form
// ------------------------------------------------------------------------------

const current_page_search_formid = 1;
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
    if(!functions.check_user_permission(loginuserinfo, [5])){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.dynamic_page_permission_fail_message(res); 
    }

    const status_list = [ { "k": "", "v": "-- ALL --" }, { "k": "Active", "v": "Active", "selected": true }, { "k": "Inactive", "v": "Inactive" } ];

    var create_btn = {};
    if(functions.check_user_permission(loginuserinfo, 6)){
      create_btn = { "tag": "button", "html": `<i class="fas fa-square-plus"></i><span class="d-none d-sm-inline"> Add permission</span>`, "attr": { "type": "button", "class": "btn btn-sm btn-primary me-2 mb-2", "onclick": "create_lbs5_form_url('pages/settings/user_permission_group/create/form')" } };
    }

    const search_form = {
      "method": "html",
      "type": "search",
      "modal": false,
      "modal-dialog-class": "",
      "modal-content-class": "",
      "div-id": "search_form_div_"+current_page_search_formid,
      "form-id": current_page_search_formid,
      "form-attr": { "action": "pages/settings/user_permission_group/search/result", "class": "row" },
      "title": { "tag": "", "html": "", "attr": [] },
      "sub-title": { "tag": "", "html": "", "attr": [] },
      "back-btn": { 
        "tag": "button", "attr": { "class": "btn btn-light btn-sm mb-2 mt-1", "onclick": current_page_search_back_fn },
        "html": '<i class="fas fa-arrow-left"></i> Back To Permission List'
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
            { "tag": "button", "html": `<i class="fas fa-circle-xmark"></i><span class="d-none d-sm-inline"> Reset</span>`, "attr": { "type": "button", "class": "btn btn-sm btn-outline-danger me-2 mb-2", "onclick": "liri_skydash_create_menu_sidebar_select('5000', '3000')" } },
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
    return res.status(200).send(html);
  }catch (error) {
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    return res.status(500).send(functions.dynamicErrorMessage(error.message));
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
    if(!functions.check_user_permission(loginuserinfo, [53])){ 
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.dynamic_page_permission_fail_message(res); 
    }
       
    const items_per_page = Number(getdata.items_per_page) || 10;
    var page = 1; if(getdata.page){ page = Number(getdata.page); if(page>0){}else{ page = 1; } }
    
    var sql_query = " FROM user_permission_group WHERE del=0 ";
    if(getdata.search && getdata.search!=""){ 
      sql_query += " AND name LIKE '%"+getdata.search.replace(/'/g, "")+"%' ";
    }
    if(getdata.status && getdata.status!=""){ 
      sql_query += " AND status LIKE '"+getdata.status.replace(/'/g, "")+"' ";
    }

    var sql = "SELECT COUNT(*) as count " + sql_query;
    const [rows1] = await conn.query(sql);
    const total_no_of_items = rows1[0].count;

    sql_query += " LIMIT " + (page-1)*items_per_page + ", " + items_per_page + " ";
    var sql = "SELECT id, name, perm, status " + sql_query;
    const [rows] = await conn.query(sql);
    
    var sql = "SELECT id, name, action FROM user_permission_list WHERE del=0 ORDER BY name, action ";
    const [rows2] = await conn.query(sql);
    const permission_list = Object.fromEntries( rows2.map(row => [ row.id, `${row.name} : ${row.action}` ]) );

    const main_divid = "my_data_table_"+current_page_search_formid+"_main_item_categoryres_main";
    const outer_divid = "my_data_table_"+current_page_search_formid+"_main_item_categoryres_outer";

    var total_pages = 0;
    if(items_per_page>0){
      total_pages = Math.ceil(total_no_of_items/items_per_page);
    }
    const table_data={
      "type": 2,
      "cols": 5,
      "title": "Permission List",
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
          "attr": { "class": "table-dark table-header-bg align-middle fw-bold"},
          0: { "value": "Sl No", "attr": {"class": " text-center w-60p "}},
          1: { "value": "Name", "attr": {"class": " text-center "}},
          2: { "value": "Status", "attr": {"class": " text-center "}},
          3: { "value": "Permissions", "attr": {"class": " text-center "}},
          4: { "value": "Action", "attr": {"class": " text-center w-80p d-print-none "}},
        }
      ],
      "tbody": {}
    };
    var i=(page-1)*items_per_page;
    var edit_permission = functions.check_user_permission(loginuserinfo, 7);
    var delete_permission = functions.check_user_permission(loginuserinfo, 8);
    rows.forEach( row => {
      i++;
      var edit_btn = '';
      if(edit_permission && row.id!=1){
        edit_btn = `<i class="fas fa-edit pointer text-warning mx-1" onclick="create_lbs5_form_url('pages/settings/user_permission_group/edit/form/`+row.id+`')"></i>`;
      }
      if(delete_permission && row.id!=1){
        edit_btn += `<i class="fas fa-trash pointer text-danger mx-1" onclick="create_lbs5_form_url('pages/settings/user_permission_group/delete/form/`+row.id+`')"></i>`;
      }
      // edit_btn += `<i class="fas fa-eye pointer text-primary mx-1 mb-1" onclick="lbs5_search_item_load(`+current_page_search_formid+`, 'pages/settings/user/search/form')"></i>`;

      row.perm = JSON.parse(row.perm).map(String);
      row.permlist = [];
      for (const key in permission_list) {
        if (permission_list.hasOwnProperty(key)) {
          if(row.perm.includes(key)){
            row.permlist.push(permission_list[key]);
          }
        }
      }
      row.permstring = row.permlist.join(", ");

      table_data['tbody'][i]={
          0: { "value": i, "attr": {"class": " text-center "}},
          1: { "value": row.name, "attr": {"class": " text-center "}},
          2: { "value": row.status, "attr": {"class": " text-center "}},
          3: { "value": row.permstring, "attr": {"class": " text-center "}},
          4: { "value": edit_btn, "attr": {"class": " text-center d-print-none "}},
      }
    });	 
    var html = `
      <div class="row" id="` + main_divid + `"><div class="col-md-12 pb-3 pt-1" id="` + outer_divid + `"></div></div>
      <script>
        var table_data = `+JSON.stringify(table_data, null, 2)+`;
        create_bs_table(table_data);
      </script>
    `;
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    return res.status(200).send(html);
  }catch (error) {
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    return res.status(500).send(functions.dynamicErrorMessage(error.message));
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
    if(!functions.check_user_permission(loginuserinfo, [6])){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_create_permission_fail_message(res); 
    }    

    var data = {"status": "Active", "name": "",};
      
    var status_list = [
      { "k": "Active", "v": "Active" },
      { "k": "Inactive", "v": "Inactive" }
    ];
    if(data.status=="Inactive"){
      status_list[1]['selected']=true;
    }else{
      status_list[0]['selected']=true;
    }


    var sql = "SELECT id, name, action FROM user_permission_list WHERE del=0 ORDER BY action ASC, name ASC ";
    const [rows] = await conn.query(sql);
    
    var grouped_permissions = {};
    rows.forEach(row => {
      if (!grouped_permissions[row.name]) grouped_permissions[row.name] = [];
      grouped_permissions[row.name].push(row);
    });

    const sorted_actions = Object.keys(grouped_permissions).sort();

    var permission_list_check = "";
    sorted_actions.forEach(name => {
      const total = grouped_permissions[name].length;
      permission_list_check += `
        <div class="col-12">
          <div class="fw-bold text-primary mt-2 mb-1 border-bottom pb-1 text-uppercase small">
            ${name}<span class="text-muted small">(<span class="selected-count" data-action="${name}">0</span> / ${total})</span>
          </div>
        </div>
      `;

      grouped_permissions[name].forEach(row => {
        permission_list_check += `
          <div class="col-md-2 col-sm-3 col-6">
            <div class="form-check mb-1">
              <label class="pointer small">
                <input class="form-check-input ms-0 me-2 perm-checkbox" type="checkbox" name="perm[]" value="${row.id}" data-action="${row.name}">
                ${row.action}
              </label>
            </div>
          </div>
        `;
      });
    });

      
    const formdata={
      "method": "html",
      "type": "",
      "div-id": "modalformdivid",
      "modal": true,
      "form-id": 1000,
      "show-footer": false,
      'modal-dialog-class': 'modal-lg',
      'modal-content-class': '',
      "form-attr": { "action": "pages/settings/user_permission_group/create/action", "class": "p-1", },
      "title": { "tag": "", "html": "Create Permissions", "attr": { "class": "fw-bold h6 text-center pt-1 pb-0 my-0" } },
      "sub-title": { "tag": "", "html": "", "attr": [] },
      "items": [
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Name", "attr": { "class": "small input-group-text w-100p" } },
            "2": { "tag": "input", "attr": { "type": "text", "name": "name", "placeholder": "Enter details..", "class": "form-control", "required": "required", "value": data.name } },
          }
        },
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Status", "attr": { "class": "small input-group-text w-100p" } },
            "2": { "tag": "select", "attr": { "class": "form-select form-select-sm", "name": "status" }, "option": status_list,  "required": "required" } 
          }
        },
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "" },
          "items": {
            "1": { "tag": "", "html": "<b>Permission</b>: ", "attr": { "class": "small mb-2" } },
            "2": { "tag": "", "html": `<div class="row g-1 user-select-none">${permission_list_check}</div>`, "attr": { "class": "small" } }, 
          }
        },
        {
          "outer-attr": { "class": "d-none" },
          "items": {
            "1": {
              "tag": "script",
              "html": `
                function updatePermissionCounts() {
                  $(document).on('change', '.perm-checkbox', function() {
                    const action = $(this).data('action');
                    const totalChecked = $(\`.perm-checkbox[data-action="\${action}"]:checked\`).length;
                    $(\`.selected-count[data-action="\${action}"]\`).text(totalChecked);
                  });
                }

                if (document.readyState !== 'loading') {
                  updatePermissionCounts();
                } else {
                  document.addEventListener('DOMContentLoaded', updatePermissionCounts);
                }
              `
            }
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
    var conn = await functions.connectDB(); if(!conn){  return functions.form_submit_db_error_message(res); }
    const loginuserinfo = await functions.checkLoginAndGetUserInfo(req, conn);
    if(!loginuserinfo){ 
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_submit_login_fail_message(res); 
    }
    if(!functions.check_user_permission(loginuserinfo, [6])){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_submit_permission_fail_message(res); 
    }
          
    var postdata = req.body;
    if(!postdata.name || !postdata.status || !postdata['perm']){
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return res.status(400).json({success: false, message: "Please provide all fields"});
    }

    postdata['perm'] = functions.normalizeToArray(postdata['perm']);
    postdata['perm'] = postdata['perm'].map(Number);
    postdata.permlist = JSON.stringify(postdata['perm']);

    var sql = "INSERT INTO user_permission_group (name, status, perm) VALUES (?, ?, ?)";
    var values = [postdata.name, postdata.status, postdata.permlist];
    await conn.query(sql, values);
    
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    return res.status(201).json({ success: true, message: "Created successfully.<script>"+current_page_search_fn+"</script>"});
  } catch (error) {
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    return res.status(500).json({ success: false, message: "Server Error: " + error.message});
  }
}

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
    if(!functions.check_user_permission(loginuserinfo, [55])){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_create_permission_fail_message(res); 
    }

    const {id} = req.params;
    if(Number(id)==1){
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_create_error_msg(res, "You cannot edit main admin permission."); 
    }

    var sql = "SELECT * FROM user_permission_group WHERE del=0 AND id = ? LIMIT 1 ";
    var values = [id];
    const [rowsd] = await conn.query(sql, values);
    if(rowsd.length > 0){ }else{
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_create_error_msg(res, "Item not found."); 
    }
    var data = rowsd[0];      
    data['perm'] = JSON.parse(data['perm']);
    data['perm'] = data['perm'].map(Number);
    
    var status_list = [
      { "k": "Active", "v": "Active", "selected": data.status==="Active" },
      { "k": "Inactive", "v": "Inactive", "selected": data.status==="Inactive" }
    ];

    var sql = "SELECT id, name, action FROM user_permission_list WHERE del=0 ORDER BY name ASC, id ASC ";
    const [rows] = await conn.query(sql);
      
    var grouped_permissions = {};
    rows.forEach(row => {
      if (!grouped_permissions[row.name]) grouped_permissions[row.name] = [];
      grouped_permissions[row.name].push(row);
    });

    const sorted_actions = Object.keys(grouped_permissions); //.sort();

    var permission_list_check = "";
    sorted_actions.forEach(name => {
      const total = grouped_permissions[name].length;
      const selectedCount = grouped_permissions[name].filter(r => data.perm.includes(r.id)).length;
      permission_list_check += `
        <div class="col-12">
          <div class="fw-bold text-primary mt-2 mb-1 border-bottom pb-1 text-uppercase small">
            ${name}
            <span class="text-muted small">(<span class="selected-count" data-action="${name}">${selectedCount}</span> / ${total})</span>
          </div>
        </div>
      `;

      grouped_permissions[name].forEach(row => {
        const checked = data.perm.includes(row.id) ? "checked" : "";
        permission_list_check += `
          <div class="col-md-2 col-sm-3 col-6">
            <div class="form-check mb-1">
              <label class="pointer small" style="user-select:none;">
                <input class="form-check-input ms-0 me-2 perm-checkbox" type="checkbox" name="perm[]" value="${row.id}" data-action="${row.name}" ${checked}>${row.action}
              </label>
            </div>
          </div>
        `;
      });
    });

    const formdata={
      "method": "html",
      "type": "",
      "div-id": "modalformdivid",
      "modal": true,
      "form-id": 1000,
      "show-footer": false,
      'modal-dialog-class': 'modal-lg',	
      'modal-content-class': '',
      "form-attr": { "action": "pages/settings/user_permission_group/edit/action/"+id, "class": "p-1 row", },
      "title": { "tag": "", "html": "Update Permission", "attr": { "class": "fw-bold h6 text-center pt-1 pb-0 my-0" } },
      "sub-title": { "tag": "", "html": "", "attr": [] },
      "items": [
        {
          "outer-attr": { "class": "col-md-6 col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Name", "attr": { "class": "small input-group-text w-100p" } },
            "2": { "tag": "input", "attr": { "type": "text", "name": "name", "placeholder": "Enter details..", "class": "form-control", "required": "required", "value": data.name } }
          }
        },
        {
          "outer-attr": { "class": "col-md-6 col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Status", "attr": { "class": "small input-group-text w-100p" } },
            "2": { "tag": "select", "attr": { "class": "form-select form-select-sm", "name": "status" }, "option": status_list,  "required": "required" } 
          }
        },
        {
          "outer-attr": { "class": "col-md-12 col-12 mb-2" },
          "inner-attr": { "class": "" },
          "items": {
            "1": { "tag": "", "html": "Permission: ", "attr": { "class": "small mb-2" } },
            "2": { "tag": "", "html":  `<div class="row g-1 user-select-none">${permission_list_check}</div>`, "attr": { "class": "small" } }, 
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
    if(!functions.check_user_permission(loginuserinfo, [55])){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_submit_permission_fail_message(res); 
    }
      
    const {id} = req.params;
    if(Number(id) == 1){
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return res.status(400).json({ success: false, message: "You cannot edit main admin permission."});
    }else if(Number(id)>0){}else{
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return res.status(400).json({ success: false, message: "Please provide identification details."});
    }
    var postdata = req.body;
    if(!postdata.name || !postdata.status || !postdata['perm']){
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return res.status(400).json({success: false, message: "Please provide all fields"});
    }

    postdata['perm'] = functions.normalizeToArray(postdata['perm']);
    postdata['perm'] = postdata['perm'].map(Number);
    postdata.permlist = JSON.stringify(postdata['perm']);
            
    var sql = "UPDATE user_permission_group SET name = ?, status = ?, perm = ? WHERE del=0 AND id = ? ";
    var values = [postdata.name, postdata.status, postdata.permlist, id];
    await conn.query(sql, values);
    
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    return res.status(201).json({ success: true, message: "Updated successfully.<script>"+current_page_search_fn+"</script>"});
  } catch (error) {
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    return res.status(500).json({ success: false, message: "Server Error: " + error.message});
  }
}

// ------------------------------------------------------------------------------
// Edit from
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
    if(!functions.check_user_permission(loginuserinfo, [56])){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_create_permission_fail_message(res); 
    }

    const {id} = req.params;
    if(Number(id)==1){
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_create_error_msg(res, "You cannot delete main admin permission.");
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
      "form-attr": { "action": "pages/settings/user_permission_group/delete/action/"+id, "class": "p-1", },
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
    if(!functions.check_user_permission(loginuserinfo, [56])){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_submit_permission_fail_message(res); 
    }
      
    const {id} = req.params;
    var postdata = req.body;
    
    if(Number(id)==1){
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return res.status(400).json({ success: false, message: "You cannot delete main admin permission."});
    }else if(Number(id)>0){}else{
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return res.status(400).json({ success: false, message: "Please provide identification details."});
    }
      
    var sql = "UPDATE user_permission_group SET del=1 WHERE del=0 AND id = ? ";
    var values = [id];
    await conn.query(sql, values);
    
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    return res.status(201).json({ success: true, message: "Deleted successfully.<script>"+current_page_search_fn+"</script>"});
  } catch (error) {
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    return res.status(500).json({ success: false, message: "Server Error: " + error.message});
  }
}