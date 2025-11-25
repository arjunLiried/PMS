import dotenv from "dotenv"
import fs from "fs"
import path from "path"
import * as functions from "../_config/functions.js"
import moment from "moment";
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
    if(!functions.check_user_permission(loginuserinfo, [57])){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.dynamic_page_permission_fail_message(res); }

      const [permRows] = await conn.query("SELECT id, name FROM perm WHERE del = 0 ORDER BY name ASC");
      const perm_list = [
  { k: "", v: "-- All --" }, 
  ...permRows.map(row => ({
    k: row.id,
    v: row.name
  }))
];
    const status_list = [
        { "k": "", "v": "-- ALL --" },
        { "k": "Active", "v": "Active", "selected": true },
        { "k": "Inactive", "v": "Inactive" }
      ];
    var create_btn = {};
    if(functions.check_user_permission(loginuserinfo, 58)){
      create_btn = { "tag": "button", "html": `<i class="fas fa-square-plus"></i><span class="d-none d-sm-inline"> Add User</span>`, "attr": { "type": "button", "class": "btn btn-sm btn-primary me-2", "onclick": "create_lbs5_form_url('pages/settings/user/create/form')" } };
    }
    const search_form = {
      "method": "html",
      "type": "search",
      // "callback": "item_categorysearch_form_create_fn_result",
      "modal": false,
      "modal-dialog-class": "",
      "modal-content-class": "",
      "div-id": "search_form_div_1",
      "form-id": 1,
      "form-attr": { "action": "pages/settings/user/search/result", "class": "row" },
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
            "1": { "tag": "", "html": "Permission", "attr": { "class": "small input-group-text" } },
            "2": { "tag": "select", "attr": { "class": "form-select form-select-sm selectpicker_form_search", "onchange": "lbs5_search(1,1)", "name": "perm" ,"multiple":"multiple"}, "option": perm_list }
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
            { "tag": "button", "html": `<i class="fas fa-circle-xmark"></i><span class="d-none d-sm-inline"> Reset</span>`, "attr": { "type": "button", "class": "btn btn-sm btn-outline-danger me-2", "onclick": "liri_skydash_create_menu_sidebar_select('5000', '2000')" } }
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
    if(!functions.check_user_permission(loginuserinfo, [57])){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.dynamic_page_permission_fail_message(res); }
       
      //----------------function for exp----------------------
      function calculate_Experience_From_JoinDate(jdateStr) {
        if (!jdateStr) return { years: 0, months: 0 };

        const jdate = new Date(jdateStr);
        const today = new Date();

        let years = today.getFullYear() - jdate.getFullYear();
        let months = today.getMonth() - jdate.getMonth();

        if (months < 0) {
          years--;
          months += 12;
        }

        if (years < 0) years = months = 0;

        return { years, months };
      }
      //------------------------------------------------------

    const items_per_page = Number(getdata.items_per_page) || 10;
    var page = 1; if(getdata.page){ page = Number(getdata.page); if(page>0){}else{ page = 1; } }
    
    var sql_query = `
      FROM user AS a
      JOIN perm AS b ON a.permid = b.id
      WHERE a.del = 0 AND b.del = 0
    `;

    if (getdata.search && getdata.search !== "") {
      sql_query += ` AND a.name LIKE '%${getdata.search.replace(/'/g, "")}%' `;
    }

    if (getdata.status && getdata.status !== "") {
      sql_query += ` AND a.status = '${getdata.status.replace(/'/g, "")}' `;
    }
    if (getdata.perm) {
      let permValues = getdata.perm;
      if (typeof permValues === "string" && permValues.includes(",")) {
        permValues = permValues.split(",");
      }
      if (typeof permValues === "string") {
        permValues = [permValues];
      }
      permValues = permValues
        .map(v => v.replace(/'/g, "").trim())
        .filter(v => v !== "");
      if (permValues.length > 0) {
        sql_query += ` AND b.id IN (${permValues.join(",")}) `;
      }
    }

sql_query += ` ORDER BY CAST(a.empid AS UNSIGNED) ASC `;

    var sql = "SELECT COUNT(*) as count " + sql_query;
    const [rows1] = await conn.query(sql);
    const total_no_of_items = rows1[0].count;

    sql_query += " LIMIT " + (page-1)*items_per_page + ", " + items_per_page + " ";
    var sql = "SELECT a.id, a.name, a.address, a.email, a.phone, b.name as perm, a.jdate, a.rdate, a.status, a.viewlogof ,a.dob,a.empid,a.uexp_year,a.uexp_month" + sql_query;
    const [rows] = await conn.query(sql);

    
    const [users] = await conn.query("SELECT id, name FROM user WHERE del=0 AND status='Active' ");

    
    const main_divid = "my_data_table_1_main_item_categoryres_main";
    const outer_divid = "my_data_table_1_main_item_categoryres_outer";

    var total_pages = 0;
    if(items_per_page>0){
      total_pages = Math.ceil(total_no_of_items/items_per_page);
    }
    const table_data={
      "type": 2,
      "cols": 16,
      "title": "User List",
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
          attr: { class: "table-dark table-header-bg align-middle fw-bold" },
          0: { value: "Sl No", attr: { class: " text-center w-60p " } },
          1: { value: "Employee Id", attr: { class: " text-center " } },
          2: { value: "Name", attr: { class: " text-center " } },
          3: { value: "Address", attr: { class: " text-center " } },
          4: { value: "Username", attr: { class: " text-center " } },
          5: { value: "DOB", attr: { class: " text-center " } },
          6: { value: "Phone", attr: { class: " text-center " } },
          7: { value: "Permission", attr: { class: " text-center " } },
          8: { value: "Joining Date", attr: { class: " text-center " } },
          9: { value: "Previous Experience", attr: { class: " text-center " } },
          10: { value: "Current Experience", attr: { class: " text-center " } },
          11: { value: "Total Experience", attr: { class: " text-center " } },
          12: { value: "Resign Date", attr: { class: " text-center " } },
          13: { value: "View Log Of", attr: { class: " text-center " } },
          14: { value: "Status", attr: { class: " text-center " } },
          15:{ value: "Action", attr: { class: " text-center w-80p " } },
        },
      ],
      "tbody": {}
    };

    var i=(page-1)*items_per_page;
    rows.forEach( row => {
      i++;
      const currentExp = calculate_Experience_From_JoinDate(row.jdate);

      const prevYears = Number(row.uexp_year) || 0;
      const prevMonths = Number(row.uexp_month) || 0;

      let totalYears = prevYears + (currentExp.years || 0);
      let totalMonths = prevMonths + (currentExp.months || 0);

      if (totalMonths >= 12) {
        totalYears += Math.floor(totalMonths / 12);
        totalMonths = totalMonths % 12;
      }

      const prevExperienceText = `${prevYears}Y ${prevMonths}M`;
      const currentExperienceText = `${currentExp.years}Y ${currentExp.months}M`;
      const totalExperienceText = `${totalYears}Y ${totalMonths}M`;


      let viewLogNames = "";
      try {
        const viewlogArray = row.viewlogof ? JSON.parse(row.viewlogof) : [];
        if (viewlogArray.length > 0) {
          viewLogNames = viewlogArray.map(id => {
            const u = users.find(u => u.id === id);
            return u ? u.name : id;
          }).join(", ");
        }
      } catch(e){
        viewLogNames = "";
      }

      var edit_btn = '';
      if(functions.check_user_permission(loginuserinfo, 59)){
        edit_btn = `<i class="fas fa-edit pointer text-warning mx-1" onclick="create_lbs5_form_url('pages/settings/user/edit/form/`+row.id+`')"></i>`;
      }
      if(functions.check_user_permission(loginuserinfo, 60)){
        edit_btn += `<i class="fas fa-trash pointer text-danger mx-1" onclick="create_lbs5_form_url('pages/settings/user/delete/form/`+row.id+`')"></i>`;
      }

      table_data["tbody"][i] = {
        0: { value: i, attr: { class: " text-center " } },
        1: { value: row.empid, attr: { class: " text-center " } },
        2: { value: row.name, attr: { class: " text-center " } },
        3: { value: row.address, attr: { class: " text-center " } },
        4: { value: row.email, attr: { class: " text-center " } },
        5: { value: row.dob ? moment(row.dob).format("DD/MM/YYYY"):"", attr: { class: " text-center " } },
        6: { value: row.phone, attr: { class: " text-center " } },
        7: { value: row.perm, attr: { class: " text-center " } },
        8: { value: row.jdate ? moment(row.jdate).format("DD/MM/YYYY"):"", attr: { class: " text-center " } },
        9: { value: prevExperienceText, attr: { class: " text-center " } },
        10: { value: currentExperienceText, attr: { class: " text-center " } },
        11: { value: totalExperienceText, attr: { class: " text-center " } },
        12: { value: row.rdate ? moment(row.rdate).format("DD/MM/YYYY"):"", attr: { class: " text-center " } },
        13: { value: viewLogNames, attr: { class: " text-center " } },
        14: { value: row.status, attr: { class: " text-center " } },
        15:{ value: edit_btn, attr: { class: " text-center " } },
      };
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
    if(!functions.check_user_permission(loginuserinfo, [58])){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_create_permission_fail_message(res); }
    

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

    const [permRows] = await conn.query("SELECT id, name FROM perm WHERE del = 0 ORDER BY name ASC");
    const permOptions = [{ k: '', v: '' },
    ...permRows.map(p => ({ k: p.id, v: p.name }))];

    const [users] = await conn.query(
      "SELECT id, name FROM user WHERE del=0 AND status='Active' ORDER BY name"
    );
    
    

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
            "1": { "tag": "", "html": "Employee ID", "attr": { "class": "small input-group-text w-100p" } },
            "2": { "tag": "input", "attr": { "type": "text", "name": "empid", "placeholder": "Enter details..", "class": "form-control", "required": "required", "value": data.empid } }
          }
        },
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Name", "attr": { "class": "small input-group-text w-100p" } },
            "2": { "tag": "input", "attr": { "type": "text", "name": "name", "placeholder": "Enter details..", "class": "form-control", "required": "required", "value": data.name } }
          }
        },
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Address", "attr": { "class": "small input-group-text w-100p" } },
            "2": { "tag": "input", "attr": { "type": "text", "name": "address", "placeholder": "Enter details..", "class": "form-control", "value": data.address } }
          }
        },
        
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Username", "attr": { "class": "small input-group-text w-100p" } },
            "2": { "tag": "input", "attr": { "type": "text", "name": "email", "placeholder": "Enter details..", "class": "form-control", "required": "required", "value": data.email } }
          }
        },
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Password", "attr": { "class": "small input-group-text w-100p" } },
            "2": { "tag": "input", "attr": { "type": "text", "name": "pass", "placeholder": "Enter details..", "class": "form-control", "required": "required", "value": data.pass } }
          }
        },
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "DOB", "attr": { "class": "small input-group-text w-100p" } },
            "2": { "tag": "input", "attr": { "type": "date", "name": "dob", "placeholder": "Enter details..", "class": "form-control", "value": data.dob } }
          }
        },
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Phone", "attr": { "class": "small input-group-text w-100p" } },
            "2": { "tag": "input", "attr": { "type": "text", "name": "phone", "placeholder": "Enter details..", "class": "form-control", "value": data.phone } }
          }
        },
        
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Joined On", "attr": { "class": "small input-group-text w-100p" } },
            "2": { "tag": "input", "attr": { "type": "date", "name": "jdate", "placeholder": "Enter details..", "class": "form-control", "value": data.jdate } }
          }
        },
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Experience", "attr": { "class": "small input-group-text w-100p" } },
            "2": { "tag": "", "html": "year", "attr": { "class": "small input-group-text w-100p" } },
            "3": { "tag": "input", "attr": { "type": "number", "name": "uexp_year", "placeholder": "Enter year", "class": "form-control", "value": data.uexp_year } },
            "4": { "tag": "", "html": "month", "attr": { "class": "small input-group-text w-100p" } },
            "5": { "tag": "input", "attr": { "type": "number", "name": "uexp_month", "placeholder": "Enter month", "class": "form-control", "value": data.uexp_month } }
          }
        },
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "View Log Of", "attr": { "class": "small input-group-text w-100p" } },
            "2": { 
                tag: "select", 
                attr: { class: "form-select form-select-sm", name: "viewlogof[]", id: "viewlogof", multiple: "multiple" },
                option: users.map(u => ({ k: u.id, v: u.name }))
              }
          }
        },
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Resigned On", "attr": { "class": "small input-group-text w-100p" } },
            "2": { "tag": "input", "attr": { "type": "date", "name": "rdate", "placeholder": "Enter details..", "class": "form-control", "value": data.rdate } }
          }
        },       
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Permission", "attr": { "class": "small input-group-text w-100p" } },
            "2": { "tag": "select", "attr": { "class": "form-select form-select-sm", "name": "perm", "required": "required" }, "option": permOptions , "required": "required",}
          }
        },   
        // {
        //   "outer-attr": { "class": "col-12 mb-2" },
        //   "inner-attr": { "class": "input-group input-group-sm" },
        //   "items": {
        //     "1": { "tag": "", "html": "Photo", "attr": { "class": "small input-group-text w-100p" } },
        //     "2": { "tag": "input", "attr": { "type": "file", "name": "photo", "accept": "image/*", "class": "form-control",
        //       } 
        //     }
        //   }
        // }
        // ,
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Status", "attr": { "class": "small input-group-text w-100p" } },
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
    const conn = await functions.connectDB();
    if (!conn) return functions.form_submit_db_error_message(res);

    const loginuserinfo = await functions.checkLoginAndGetUserInfo(req, conn);
    if (!loginuserinfo){
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_submit_login_fail_message(res);
    }
    if (!functions.check_user_permission(loginuserinfo, [58])) {
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_submit_permission_fail_message(res);
    }

    const postdata = req.body;

    // Validate required fields
    if (!postdata.name || !postdata.perm || !postdata.pass) {
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return res.status(400).json({ success: false, message: "Please provide all fields" });
    }


      postdata['viewlogof[]'] = functions.normalizeToArray(postdata['viewlogof[]']); 
      postdata['viewlogof[]'] = postdata['viewlogof[]'].map(Number); 
      const viewlogof_value = JSON.stringify(postdata['viewlogof[]']); 

    
    const sql = "INSERT INTO user (name, address, email, pass, dob, phone, viewlogof, jdate, rdate, permid, status,empid,uexp_year,uexp_month) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
    const values = [
      postdata.name,
      postdata.address || "",
      postdata.email || "",
      postdata.pass || "",
      postdata.dob || null,
      postdata.phone || "",
      viewlogof_value,  
      postdata.jdate || null,
      postdata.rdate || null,
      postdata.perm,
      postdata.status,
      postdata.empid,
      postdata.uexp_year || 0,
      postdata.uexp_month || 0
    ];

    const [result] = await conn.query(sql, values);
    postdata.id = result.insertId;

    if (typeof conn !== 'undefined') { functions.closeDB(conn); }

    res.status(201).json({ 
      success: true, 
      message: "Created successfully.<script>lbs5_search(1,1)</script>" 
    });

    return true;

  } catch (error) {
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    res.status(500).json({ success: false, message: "Server Error: " + error.message });
    return false;
  }
};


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
    if(!functions.check_user_permission(loginuserinfo, [59])){ 
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_create_permission_fail_message(res); }

      const {id} = req.params;

      var data = {"status": "Active", "name": "", "address": "", "email": "", "pass": "", "phone": "", "jdate": "", "rdate": ""};
      
      var sql = "SELECT * FROM user WHERE del=0 AND id = ? LIMIT 1 ";
      var values = [id];
      const [rowsd] = await conn.query(sql, values);
      if(rowsd.length > 0){ 
        var data = rowsd[0];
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
      
      const [permRows] = await conn.query("SELECT id, name FROM perm WHERE del = 0 ORDER BY name ASC");
      const permOptions = permRows.map(p => {
      let opt = { k: p.id, v: p.name };
        if (Number(data.permid) === Number(p.id)) {
          opt.selected = true;   
        }
        return opt;
      })


      const [users] = await conn.query(
      "SELECT id, name FROM user WHERE del=0 AND status='Active' ORDER BY name"
    );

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
        //   {
        //   "outer-attr": { "class": "col-12 mb-2" },
        //   "inner-attr": { "class": "input-group input-group-sm" },
        //   "items": {
        //     "1": { "tag": "", "html": "Profile Image", "attr": { "class": "small input-group-text w-100p" } },
        //     "2": { "tag": "input", "attr": { "type": "file", "name": "file", "class": "form-control", "required": "required" } }
        //   }
        // },
          {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Employee ID", "attr": { "class": "small input-group-text w-100p" } },
            "2": { "tag": "input", "attr": { "type": "text", "name": "empid", "placeholder": "Enter details..", "class": "form-control", "required": "required", "value": data.empid } }
          }
        },
          {
            "outer-attr": { "class": "col-12 mb-2" },
            "inner-attr": { "class": "input-group input-group-sm" },
            "items": {
              "1": { "tag": "", "html": "Name", "attr": { "class": "small input-group-text w-100p" } },
              "2": { "tag": "input", "attr": { "type": "text", "name": "name", "placeholder": "Enter details..", "class": "form-control", "required": "required", "value": data.name } }
            }
          },
          {
            "outer-attr": { "class": "col-12 mb-2" },
            "inner-attr": { "class": "input-group input-group-sm" },
            "items": {
              "1": { "tag": "", "html": "Address", "attr": { "class": "small input-group-text w-100p" } },
              "2": { "tag": "input", "attr": { "type": "text", "name": "address", "placeholder": "Enter details..", "class": "form-control", "value": data.address } }
            }
          },
          {
            "outer-attr": { "class": "col-12 mb-2" },
            "inner-attr": { "class": "input-group input-group-sm" },
            "items": {
              "1": { "tag": "", "html": "Username", "attr": { "class": "small input-group-text w-100p" } },
              "2": { "tag": "input", "attr": { "type": "text", "name": "email", "placeholder": "Enter details..", "class": "form-control", "required": "required", "value": data.email } }
            }
          },
          {
            "outer-attr": { "class": "col-12 mb-2" },
            "inner-attr": { "class": "input-group input-group-sm" },
            "items": {
              "1": { "tag": "", "html": "Password", "attr": { "class": "small input-group-text w-100p" } },
              "2": { "tag": "input", "attr": { "type": "text", "name": "pass", "placeholder": "Enter details..", "class": "form-control", "required": "required", "value": data.pass } }
            }
          },
          {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "DOB", "attr": { "class": "small input-group-text w-100p" } },
            "2": { "tag": "input", "attr": { "type": "date", "name": "dob", "placeholder": "Enter details..", "class": "form-control", "value": data.dob } }
          }
        },
          {
            "outer-attr": { "class": "col-12 mb-2" },
            "inner-attr": { "class": "input-group input-group-sm" },
            "items": {
              "1": { "tag": "", "html": "Phone", "attr": { "class": "small input-group-text w-100p" } },
              "2": { "tag": "input", "attr": { "type": "text", "name": "phone", "placeholder": "Enter details..", "class": "form-control", "value": data.phone } }
            }
          },
          {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "View Log Of", "attr": { "class": "small input-group-text w-100p" } },
            "2": { 
                tag: "select", 
                attr: { class: "form-select form-select-sm", name: "viewlogof[]", id: "viewlogof", multiple: "multiple"},
                option: users.map(u => ({ k: u.id, v: u.name,selected: (data.viewlogof && Array.isArray(JSON.parse(data.viewlogof)) &&JSON.parse(data.viewlogof).includes(u.id)) }))
              }
          }
        },
          {
            "outer-attr": { "class": "col-12 mb-2" },
            "inner-attr": { "class": "input-group input-group-sm" },
            "items": {
              "1": { "tag": "", "html": "Joined On", "attr": { "class": "small input-group-text w-100p" } },
              "2": { "tag": "input", "attr": { "type": "date", "name": "jdate", "placeholder": "Enter details..", "class": "form-control", "value": data.jdate } }
            }
          },
          {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Experience", "attr": { "class": "small input-group-text w-100p" } },
            "2": { "tag": "", "html": "year", "attr": { "class": "small input-group-text w-100p" } },
            "3": { "tag": "input", "attr": { "type": "number", "name": "uexp_year", "placeholder": "Enter year", "class": "form-control", "value": data.uexp_year } },
            "4": { "tag": "", "html": "month", "attr": { "class": "small input-group-text w-100p" } },
            "5": { "tag": "input", "attr": { "type": "number", "name": "uexp_month", "placeholder": "Enter month", "class": "form-control", "value": data.uexp_month } }
          }
        },
          {
            "outer-attr": { "class": "col-12 mb-2" },
            "inner-attr": { "class": "input-group input-group-sm" },
            "items": {
              "1": { "tag": "", "html": "Resigned On", "attr": { "class": "small input-group-text w-100p" } },
              "2": { "tag": "input", "attr": { "type": "date", "name": "rdate", "placeholder": "Enter details..", "class": "form-control", "value": data.rdate } }
            }
          },
          {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Permission", "attr": { "class": "small input-group-text w-100p" } },
            "2": { "tag": "select", "attr": { "class": "form-select form-select-sm", "name": "perm", "required": "required" }, "option": permOptions }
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
    if(!functions.check_user_permission(loginuserinfo, [59])){ 
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_submit_permission_fail_message(res); }
      
      const {id} = req.params;
      var postdata = req.body;
      
      if(!id || Number(id) <= 0){
        if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return res.status(400).json({ success: false, message: "Invalid user ID." });
    }

    if(!postdata.name  || !postdata.email || !postdata.pass ||  !postdata.perm ){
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

    var sql = "SELECT * FROM user WHERE del=0 AND id = ? LIMIT 1 ";
      var values = [id];
      const [rowsd] = await conn.query(sql, values);
      if(rowsd.length > 0){ 
        var data = rowsd[0];
      }
      
      postdata['viewlogof[]'] = functions.normalizeToArray(postdata['viewlogof[]']); 
      postdata['viewlogof[]'] = postdata['viewlogof[]'].map(Number); 
      const viewlogof_value = JSON.stringify(postdata['viewlogof[]']);
      var sql = `
      UPDATE user 
      SET name = ?, address = ?, email = ?, pass = ?,dob = ?, phone = ?,viewlogof=?, permid = ?, jdate = ?, rdate = ?, status = ? ,empid = ?,uexp_year = ?,uexp_month = ?
      WHERE del=0 AND id = ? 
    `;
          var values = [
      postdata.name,
      postdata.address,
      postdata.email,   
      postdata.pass,
      postdata.dob || null,
      postdata.phone,
      viewlogof_value,
      postdata.perm,
      postdata.jdate || null,
      postdata.rdate || null,
      postdata.status,
      postdata.empid,
      postdata.uexp_year,
      postdata.uexp_month,
      id
    ];
      
      const [result] = await conn.query(sql, values);
      postdata['id'] = id;
      delete postdata.auth;
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      res.status(201).json({ success: true, message: "Updated successfully.<script>lbs5_search(1,1)</script>"});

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
    if(!functions.check_user_permission(loginuserinfo, [60])){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_create_permission_fail_message(res); }

      const {id} = req.params;

      var data = {"status": "Active", "name": "", "address": "", "email": "", "pass": "", "phone": "", "jdate": "", "rdate": ""};
      
      var sql = "SELECT * FROM user WHERE del=0 AND id = ? LIMIT 1 ";
      var values = [id];
      const [rowsd] = await conn.query(sql, values);
      if(rowsd.length > 0){ 
        var data = rowsd[0];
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
    if(!functions.check_user_permission(loginuserinfo, [60])){ 
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_submit_permission_fail_message(res); }
      
      const {id} = req.params;
      var postdata = req.body;
      
      if(Number(id)>0){}else{
        if (typeof conn !== 'undefined') { functions.closeDB(conn); }
        return res.status(400).json({ success: false, message: "Please provide identification details."});
      }
      
      var sql = "UPDATE user SET del=1 WHERE del=0 AND id = ? ";
      var values = [id];
      
      const [result] = await conn.query(sql, values);
      postdata['id'] = id;
      delete postdata.auth;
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