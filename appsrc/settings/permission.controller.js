import dotenv from "dotenv"
import fs from "fs"
import path from "path"
import * as functions from "../_config/functions.js"
import { JSONCookie } from "cookie-parser";
dotenv.config();

// ------------------------------------------------------------------------------
// Get search form
// ------------------------------------------------------------------------------

export const SearchForm = async (req, res) => {
  var getdata = req.query;
  try {
    var conn = await functions.connectDB();
    if(!conn){  return functions.dynamic_page_db_error_message(res); }
    const loginuserinfo = await functions.checkLoginAndGetUserInfo(req, conn);
    if(!loginuserinfo){ 
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.dynamic_page_login_fail_message(res); }
    if(!functions.check_user_permission(loginuserinfo, [53])){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.dynamic_page_permission_fail_message(res); }

    const status_list = [
        { "k": "", "v": "-- ALL --" },
        { "k": "Active", "v": "Active", "selected": true },
        { "k": "Inactive", "v": "Inactive" }
      ];
    var create_btn = {};
    if(functions.check_user_permission(loginuserinfo, 54)){
      create_btn = { "tag": "button", "html": `<i class="fas fa-square-plus"></i><span class="d-none d-sm-inline"> Add permission</span>`, "attr": { "type": "button", "class": "btn btn-sm btn-primary me-2", "onclick": "create_lbs5_form_url('pages/settings/permission/create/form')" } };
    }
    const search_form = {
      "method": "html",
      "type": "search",
      "modal": false,
      "modal-dialog-class": "",
      "modal-content-class": "",
      "div-id": "search_form_div_1",
      "form-id": 1,
      "form-attr": { "action": "pages/settings/permission/search/result", "class": "row" },
      "title": { "tag": "", "html": "", "attr": [] },
      "sub-title": { "tag": "", "html": "", "attr": [] },
      "back-btn": { 
        "tag": "button", "attr": { "class": "btn btn-outline-dark btn-sm mt-3", "onclick": "lbs5_search_item_back(1)" },
        "html": '<i class="fas fa-arrow-left"></i> Back'
      },
      "items": [
        {
          "outer-attr": { "class": "col-12 col-sm-6 col-md-4 col-xl-3 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Search", "attr": { "class": "small input-group-text" } },
            "2": { "tag": "input", "attr": { "type": "text", "name": "search", "placeholder": "Enter search key..", "class": "form-control form-control-sm", "onchange": "lbs5_search(1,1)" } }
          }
        },
        {
          "outer-attr": { "class": "col-12 col-sm-6 col-md-4 col-xl-3 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Status", "attr": { "class": "small input-group-text" } },
            "2": { "tag": "select", "attr": { "class": "form-select form-select-sm selectpicker_form_search", "onchange": "lbs5_search(1,1)", "name": "status" }, "option": status_list }
          }
        },
        {
        "outer-attr": { "class": "col-12 col-sm-6 col-md-4 col-xl-3 mb-3" },
        "inner-attr": { "class": "input-group input-group-sm" },
        "items": {
          "1": { "tag": "", "html": "Items Per Page", "attr": { "class": "small input-group-text" } },
          "2": { "tag": "select", "attr": { "class": "form-select form-select-sm selectpicker_form_search", "onchange": "lbs5_search(1,1)", "name": "items_per_page" }, "option": functions.getitem_per_page_list() }
        }
      },

        {
          "outer-attr": { "class": "col-12 mb-1" },
          "items": [
            create_btn,
            { "tag": "button", "html": `<i class="fas fa-search"></i><span class="d-none d-sm-inline"> Refresh</span>`, "attr": { "type": "button", "class": "btn btn-sm btn-outline-success me-2", "onclick": "lbs5_search(1,1)" } },
            { "tag": "button", "html": `<i class="fas fa-circle-xmark"></i><span class="d-none d-sm-inline"> Reset</span>`, "attr": { "type": "button", "class": "btn btn-sm btn-outline-danger me-2", "onclick": "liri_skydash_create_menu_sidebar_select('5000', '3000')" } }
          ]
        }
      ]
    }
    
    var html = `
      <div id="row"><div class="col-12 px-2" id="search_form_div_1"></div></div>
      <script>
      var search_form = `+JSON.stringify(search_form, null, 2)+`;
      create_lbs5_form(search_form);
      </script>
    `;
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    res.status(200).send(html);
  }catch (error) {
    console.log(error)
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
    var conn = await functions.connectDB();
    if(!conn){  return functions.dynamic_page_db_error_message(res); }
    const loginuserinfo = await functions.checkLoginAndGetUserInfo(req, conn);
    if(!loginuserinfo){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.dynamic_page_login_fail_message(res); }
    if(!functions.check_user_permission(loginuserinfo, [53])){ 
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.dynamic_page_permission_fail_message(res); }
       
const items_per_page = Number(getdata.items_per_page) || 10;
    var page = 1; if(getdata.page){ page = Number(getdata.page); if(page>0){}else{ page = 1; } }
    
    var sql_query = " FROM perm WHERE del=0 ";
    if(getdata.search){ 
      if(getdata.search!=""){ 
        sql_query += " AND name LIKE '%"+getdata.search.replace(/'/g, "")+"%' ";
      }
    }
    if(getdata.status){ 
      if(getdata.status!=""){ 
        sql_query += " AND status LIKE '"+getdata.status.replace(/'/g, "")+"' ";
      }
    }

    var sql = "SELECT COUNT(*) as count " + sql_query;
    const [rows1] = await conn.query(sql);
    const total_no_of_items = rows1[0].count;

    sql_query += " LIMIT " + (page-1)*items_per_page + ", " + items_per_page + " ";
    var sql = "SELECT id, name, perm, status " + sql_query;
    const [rows] = await conn.query(sql);


    
    var sql = "SELECT id, name, action FROM permlist WHERE del=0 ORDER BY name, action ";
    const [rows2] = await conn.query(sql);
    
    var permission_list = {};
    rows2.forEach( row => {
      permission_list[row.id]=row.name+' : '+row.action;
    })

    const main_divid = "my_data_table_1_main_item_categoryres_main";
    const outer_divid = "my_data_table_1_main_item_categoryres_outer";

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
      "class": " align-middle table-sm table-hover table-bordered mb-0 rounded-top-4 overflow-hidden",
      "hide-hide-btn": true,
      "search_form_id": 1,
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
          4: { "value": "Action", "attr": {"class": " text-center w-80p "}},
        }
      ],
      "tbody": {}
    };
    var i=(page-1)*items_per_page;
    rows.forEach( row => {
      i++;
      var edit_btn = '';
      if(functions.check_user_permission(loginuserinfo, 55)){
        edit_btn = `<i class="fas fa-edit pointer text-warning mx-1" onclick="create_lbs5_form_url('pages/settings/permission/edit/form/`+row.id+`')"></i>`;
      }
      if(functions.check_user_permission(loginuserinfo, 56)){
        edit_btn += `<i class="fas fa-trash pointer text-danger mx-1" onclick="create_lbs5_form_url('pages/settings/permission/delete/form/`+row.id+`')"></i>`;
      }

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
          4: { "value": edit_btn, "attr": {"class": " text-center "}},
      }
    });	 
    var html = `
    <div class="row" id="` + main_divid + `">
        <div class="col-md-12 pb-3 pt-1" id="` + outer_divid + `">
        </div>
    </div>
    <script>
    var table_data = `+JSON.stringify(table_data, null, 2)+`;
    create_bs_table(table_data);
    </script>
      `;
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    res.status(200).send(html);
  }catch (error) {
    console.log(error)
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
    var conn = await functions.connectDB();
    if(!conn){  return functions.form_create_db_error_message(res); }
    const loginuserinfo = await functions.checkLoginAndGetUserInfo(req, conn);
    if(!loginuserinfo){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_create_login_fail_message(res); }
    if(!functions.check_user_permission(loginuserinfo, [54])){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_create_permission_fail_message(res); }    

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


    var sql = "SELECT id, name, action FROM permlist WHERE del=0 ORDER BY action ASC, name ASC ";
    const [rows] = await conn.query(sql);
    
    var grouped_permissions = {};
    rows.forEach(row => {
      if (!grouped_permissions[row.action]) grouped_permissions[row.action] = [];
      grouped_permissions[row.action].push(row);
    });

    const sorted_actions = Object.keys(grouped_permissions).sort();

var permission_list_check = "";
sorted_actions.forEach(action => {
  const total = grouped_permissions[action].length;
  permission_list_check += `
    <div class="col-12">
      <div class="fw-bold text-primary mt-2 mb-1 border-bottom pb-1 text-uppercase small">
        ${action}
        <span class="text-muted small">(
          <span class="selected-count" data-action="${action}">0</span> / ${total}
        )</span>
      </div>
    </div>
  `;

  grouped_permissions[action].forEach(row => {
    permission_list_check += `
      <div class="col-md-2 col-sm-3 col-6">
        <div class="form-check mb-1">
          <label class="pointer small">
            <input class="form-check-input ms-0 me-2 perm-checkbox" 
                   type="checkbox" 
                   name="perm[]" 
                   value="${row.id}" 
                   data-action="${row.action}">
            ${row.name}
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
      "form-attr": { "action": "pages/settings/permission/create/action", "class": "p-1", },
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
        // Grouped checkbox count updater
        function updatePermissionCounts() {
          $(document).on('change', '.perm-checkbox', function() {
            const action = $(this).data('action');
            const totalChecked = $(\`.perm-checkbox[data-action="\${action}"]:checked\`).length;
            $(\`.selected-count[data-action="\${action}"]\`).text(totalChecked);
          });
        }

        // Initialize after DOM load
        if (document.readyState !== 'loading') {
          updatePermissionCounts();
        } else {
          document.addEventListener('DOMContentLoaded', updatePermissionCounts);
        }
      `
    }
  }
}
,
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
// Create item
// ------------------------------------------------------------------------------
export const CreateAction = async (req, res) => {

  try {
    var conn = await functions.connectDB();
    if(!conn){  return functions.form_submit_db_error_message(res); }
    const loginuserinfo = await functions.checkLoginAndGetUserInfo(req, conn);
    if(!loginuserinfo){ 
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_submit_login_fail_message(res); }
    if(!functions.check_user_permission(loginuserinfo, [54])){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_submit_permission_fail_message(res); }
          
      var postdata = req.body;
      if(!postdata.name || !postdata.status || !postdata['perm[]']){
        if (typeof conn !== 'undefined') { functions.closeDB(conn); }
        return res.status(400).json({success: false, message: "Please provide all fields"});
      }

      postdata['perm[]'] = functions.normalizeToArray(postdata['perm[]']);
      postdata['perm[]'] = postdata['perm[]'].map(Number);
      postdata.permlist = JSON.stringify(postdata['perm[]']);

      var sql = "INSERT INTO perm (name, status, perm) VALUES (?, ?, ?)";
      var values = [postdata.name, postdata.status, postdata.permlist];
      
      const [result] = await conn.query(sql, values);
      postdata['id'] = result.insertId;
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      res.status(201).json({ success: true, message: "Created successfully.<script>lbs5_search(1,1)</script>"});

    // // await conn.end();
    return true;

  } catch (error) {
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    res.status(500).json({ success: false, message: "Server Error: " + error.message});
    return false;

  }
}

// ------------------------------------------------------------------------------
// Edit from
// ------------------------------------------------------------------------------
export const EditForm = async (req, res) => {
  var getdata = req.query;
  try {
    var conn = await functions.connectDB();
    if(!conn){  return functions.form_create_db_error_message(res); }
    const loginuserinfo = await functions.checkLoginAndGetUserInfo(req, conn);
    if(!loginuserinfo){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_create_login_fail_message(res); }
    if(!functions.check_user_permission(loginuserinfo, [55])){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_create_permission_fail_message(res); }

      const {id} = req.params;

      var data = {"status": "Active", "name": "",};
      
      var sql = "SELECT * FROM perm WHERE del=0 AND id = ? LIMIT 1 ";
      var values = [id];
      const [rowsd] = await conn.query(sql, values);
      if(rowsd.length > 0){ 
        var data = rowsd[0];
        data['perm'] = JSON.parse(data['perm']);
        data['perm'] = data['perm'].map(Number);
      }
      var status_list = [
        { "k": "Active", "v": "Active" },
        { "k": "Inactive", "v": "Inactive" }
      ];
      if(data.status=="Inactive"){
        status_list[1]['selected']=true;
      }else{
        status_list[0]['selected']=true;
      }

      var sql = "SELECT id, name, action FROM permlist WHERE del=0 ORDER BY name ASC, action ASC ";
      const [rows] = await conn.query(sql);
      
var grouped_permissions = {};
rows.forEach(row => {
  if (!grouped_permissions[row.action]) grouped_permissions[row.action] = [];
  grouped_permissions[row.action].push(row);
});

const sorted_actions = Object.keys(grouped_permissions).sort();

var permission_list_check = "";
sorted_actions.forEach(action => {
  const total = grouped_permissions[action].length;
  // Count how many of this group are pre-checked
  const selectedCount = grouped_permissions[action].filter(r => data.perm.includes(r.id)).length;

  permission_list_check += `
    <div class="col-12">
      <div class="fw-bold text-primary mt-2 mb-1 border-bottom pb-1 text-uppercase small">
        ${action}
        <span class="text-muted small">(
          <span class="selected-count" data-action="${action}">${selectedCount}</span> / ${total}
        )</span>
      </div>
    </div>
  `;

  grouped_permissions[action].forEach(row => {
    const checked = data.perm.includes(row.id) ? "checked" : "";
    permission_list_check += `
      <div class="col-md-2 col-sm-3 col-6">
        <div class="form-check mb-1">
          <label class="pointer small" style="user-select:none;">
            <input class="form-check-input ms-0 me-2 perm-checkbox"
                   type="checkbox"
                   name="perm[]"
                   value="${row.id}"
                   data-action="${row.action}"
                   ${checked}>
            ${row.name}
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
        "form-attr": { "action": "pages/settings/permission/edit/action/"+id, "class": "p-1 row", },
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
// Edit item
// ------------------------------------------------------------------------------
export const EditAction = async (req, res) => {

  try {
    var conn = await functions.connectDB();
    if(!conn){  return functions.form_submit_db_error_message(res); }
    const loginuserinfo = await functions.checkLoginAndGetUserInfo(req, conn);
    if(!loginuserinfo){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_submit_login_fail_message(res); }
    if(!functions.check_user_permission(loginuserinfo, [55])){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_submit_permission_fail_message(res); }
      
      const {id} = req.params;
      if(Number(id)>0){}else{
        if (typeof conn !== 'undefined') { functions.closeDB(conn); }
        return res.status(400).json({ success: false, message: "Please provide identification details."});
      }
      var postdata = req.body;
      if(!postdata.name || !postdata.status || !postdata['perm[]']){
        if (typeof conn !== 'undefined') { functions.closeDB(conn); }
        return res.status(400).json({success: false, message: "Please provide all fields"});
      }

      postdata['perm[]'] = functions.normalizeToArray(postdata['perm[]']);
      postdata['perm[]'] = postdata['perm[]'].map(Number);
      postdata.permlist = JSON.stringify(postdata['perm[]']);
            
      var sql = "UPDATE perm SET name = ?, status = ?, perm = ? WHERE del=0 AND id = ? ";
      var values = [postdata.name, postdata.status, postdata.permlist, id];
      
      const [result] = await conn.query(sql, values);
      postdata['id'] = id;
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      res.status(201).json({ success: true, message: "Updated successfully.<script>lbs5_search(1,'')</script>"});

    // // await conn.end();
    return true;

  } catch (error) {
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    res.status(500).json({ success: false, message: "Server Error: " + error.message});
    return false;

  }
}


// ------------------------------------------------------------------------------
// Edit from
// ------------------------------------------------------------------------------
export const DeleteForm = async (req, res) => {
  var getdata = req.query;
  try {
    var conn = await functions.connectDB();
    if(!conn){  return functions.form_create_db_error_message(res); }
    const loginuserinfo = await functions.checkLoginAndGetUserInfo(req, conn);
    if(!loginuserinfo){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_create_login_fail_message(res); }
    if(!functions.check_user_permission(loginuserinfo, [56])){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_create_permission_fail_message(res); }

      const {id} = req.params;

      var data = {"status": "Active", "name": "", "address": "", "email": "", "pass": "", "phone": "", "jdate": "", "rdate": ""};
      
      var status_list = [
        { "k": "Active", "v": "Active" },
        { "k": "Inactive", "v": "Inactive" }
      ];
      if(data.status=="Inactive"){
        status_list[1]['selected']=true;
      }else{
        status_list[0]['selected']=true;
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
        "form-attr": { "action": "pages/settings/permission/delete/action/"+id, "class": "p-1", },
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
// Delete item
// ------------------------------------------------------------------------------
export const DeleteAction = async (req, res) => {

  try {
    var conn = await functions.connectDB();
    if(!conn){  return functions.form_submit_db_error_message(res); }
    const loginuserinfo = await functions.checkLoginAndGetUserInfo(req, conn);
    if(!loginuserinfo){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_submit_login_fail_message(res); }
    if(!functions.check_user_permission(loginuserinfo, [56])){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_submit_permission_fail_message(res); }
      
      const {id} = req.params;
      var postdata = req.body;
      
      if(Number(id)>0){}else{
        if (typeof conn !== 'undefined') { functions.closeDB(conn); }
        return res.status(400).json({ success: false, message: "Please provide identification details."});
      }
      
      var sql = "UPDATE perm SET del=1 WHERE del=0 AND id = ? ";
      var values = [id];
      
      const [result] = await conn.query(sql, values);
      postdata['id'] = id;
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      res.status(201).json({ success: true, message: "Deleted successfully.<script>lbs5_search(1,1)</script>"});

    // // await conn.end();
    return true;

  } catch (error) {
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    res.status(500).json({ success: false, message: "Server Error: " + error.message});
    return false;

  }
}