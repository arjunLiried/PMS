import dotenv from "dotenv"
import fs from "fs"
import path from "path"
import * as functions from "../_config/functions.js"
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
    if(!functions.check_user_permission(loginuserinfo, [49])){  
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.dynamic_page_permission_fail_message(res); }

    const status_list = [
        { "k": "", "v": "-- ALL --" },
        { "k": "Active", "v": "Active", "selected": true },
        { "k": "Inactive", "v": "Inactive" }
      ];
    var create_btn = {};
    if(functions.check_user_permission(loginuserinfo, 50)){
      create_btn = { "tag": "button", "html": `<i class="fas fa-square-plus"></i><span class="d-none d-sm-inline"> Add Activity</span>`, "attr": { "type": "button", "class": "btn btn-sm btn-primary me-2", "onclick": "create_lbs5_form_url('pages/settings/activity/create/form')" } };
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
      "form-attr": { "action": "pages/settings/activity/search/result", "class": "row" },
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
            { "tag": "button", "html": `<i class="fas fa-circle-xmark"></i><span class="d-none d-sm-inline"> Reset</span>`, "attr": { "type": "button", "class": "btn btn-sm btn-outline-danger me-2", "onclick": "liri_skydash_create_menu_sidebar_select('5000', '1000')" } }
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
    if(!functions.check_user_permission(loginuserinfo, [49])){
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.dynamic_page_permission_fail_message(res);
    }

const items_per_page = Number(getdata.items_per_page) || 5;
    var page = 1;
    if(getdata.page){ 
      page = Number(getdata.page); 
      if(page <= 0){ page = 1; } 
    }

    // Fetch activities with sub-activities
    var sql = `SELECT id, name, status FROM activity WHERE del=0 AND id IN(SELECT activityid FROM subactivity  WHERE del=0) `;

    if(getdata.search && getdata.search!=""){
      sql += ` AND (name LIKE '%${getdata.search.replace(/'/g,"")}%'
               OR id IN(SELECT activityid FROM subactivity  WHERE del=0 AND name LIKE '%${getdata.search.replace(/'/g,"")}%') )`;
    }
    if(getdata.status && getdata.status!=""){
      sql += ` AND status='${getdata.status.replace(/'/g,"")}'`;
    }

    sql += ` LIMIT ${(page-1)*items_per_page}, ${items_per_page}`;
    const [rows] = await conn.query(sql);

    var activity_list={};
    if(rows.length>0){
      rows.forEach(row => {
        row['subactivity']=[];
        activity_list[row.id]=row;
      });
      var sql = "SELECT id, activityid, name,is_parallel, status FROM subactivity WHERE del=0 AND activityid IN ("+Object.keys(activity_list).join(",")+")";
      const [rowsa] = await conn.query(sql);
      if(rowsa.length>0){
        rowsa.forEach(row => {
          activity_list[row.activityid]['subactivity'].push(row);
        });
      }
    }

    // Count total activities for pagination
    var count_sql = `SELECT COUNT(*) AS count FROM activity WHERE del=0`;
    if(getdata.search && getdata.search!=""){
      count_sql += ` AND name LIKE '%${getdata.search.replace(/'/g,"")}%')`;
    }
    if(getdata.status && getdata.status!=""){
      count_sql += ` AND status='${getdata.status.replace(/'/g,"")}'`;
    }
    const [count_rows] = await conn.query(count_sql);
    const total_no_of_items = count_rows[0].count;

    const main_divid = "my_data_table_1_main_item_categoryres_main";
    const outer_divid = "my_data_table_1_main_item_categoryres_outer";

    var total_pages = 0;
    if(items_per_page>0){
      total_pages = Math.ceil(total_no_of_items/items_per_page);
    }

    const table_data={
      "type": 2,
      "cols": 7,
      "title": "Activity List",
      "title-class": "h4 fw-bold col-12 text-center mt-3 mb-0",
      'outer-div': outer_divid,
      'main-div': main_divid,
      "class": "align-middle table-sm table-hover table-bordered mb-0 rounded-top-4 overflow-hidden",
      "hide-hide-btn": true,
      "search_form_id": 1,
      "current_page": page,
      "total_no_pages": total_pages,
      "download-xlsx": true,
      "thead": [
        {
          "attr": { "class": "table-dark table-header-bg align-middle fw-bold"},
          0: { "value": "Sl No", "attr": {"class": "text-center w-60p"}},
          1: { "value": "Activity", "attr": {"class": "text-center"}},
          2: { "value": "Status", "attr": {"class": "text-center"}},
          3: { "value": "Sub Activity", "attr": {"class": "text-center"}},
          4: { "value": "Sub Status", "attr": {"class": "text-center"}},
          // 5: { "value": "Is Parallel", "attr": {"class": "text-center"}},
          6: { "value": "Action", "attr": {"class": "text-center w-80p"}},
        }
      ],
      "tbody": {}
    };

    var i = (page-1)*items_per_page; var j=0;
    rows.forEach(row => {
      i++;
      var edit_btn = '';
      if(functions.check_user_permission(loginuserinfo, 51)){
        edit_btn = `<i class="fas fa-edit pointer text-warning mx-1" onclick="create_lbs5_form_url('pages/settings/activity/edit/form/${row.id}')"></i>`;
      }
      if(functions.check_user_permission(loginuserinfo, 52)){
        edit_btn += `<i class="fas fa-trash pointer text-danger mx-1" onclick="create_lbs5_form_url('pages/settings/activity/delete/form/${row.id}')"></i>`;
      }

      var rowspan = row['subactivity'].length;
      table_data['tbody'][j] = {
        0: { "value": i, "attr": {"class": "text-center", "rowspan": rowspan}},
        1: { "value": row.name, "attr": {"class": "text-center", "rowspan": rowspan}},
        2: { "value": row.status, "attr": {"class": "text-center", "rowspan": rowspan}},
        // 3: { "value": row.sub_name || '-', "attr": {"class": "text-center"}},
        // 4: { "value": row.sub_status || '-', "attr": {"class": "text-center"}},
        6: { "value": edit_btn, "attr": {"class": "text-center", "rowspan": rowspan}},
      };
      row['subactivity'].forEach(rowsa=> {
        if(!table_data['tbody'][j]){ table_data['tbody'][j]={};}
        table_data['tbody'][j][3]={ "value": rowsa.name || '-', "attr": {"class": "text-center"}};
        table_data['tbody'][j][4]={ "value": rowsa.status || '-', "attr": {"class": "text-center"}};
        // table_data['tbody'][j][5]={ "value": rowsa.is_parallel, "attr": {"class": "text-center"}};
        j++;
      });
    });

    var html = `
      <div class="row" id="` + main_divid + `">
        <div class="col-md-12 pb-3 pt-1" id="` + outer_divid + `"></div>
      </div>
      <script>
        var table_data = `+JSON.stringify(table_data, null, 2)+`;
        create_bs_table(table_data);
      </script>
    `;
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    res.status(200).send(html);

  } catch (error) {
    console.log(error);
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
    if(!functions.check_user_permission(loginuserinfo, [50])){  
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
      
    const is_parallel_list = [
  { k: "No",  v: "No",  selected: data.is_parallel === "No" || !data.is_parallel },
  { k: "Yes", v: "Yes", selected: data.is_parallel === "Yes" }
];

const formdata = {
  "method": "html",
  "type": "",
  "div-id": "modalformdivid",
  "modal": true,
  "form-id": 1000,
  "show-footer": false,
  'modal-content-class': '',
  'modal-dialog-class': ' modal-dialog-medium-size ',
  "form-attr": { "action": "pages/settings/activity/create/action", "class": "p-1 row" },
  "title": { 
    "tag": "", 
    "html": "Create Activity", 
    "attr": { "class": "fw-bold h6 text-center pt-1 pb-0 my-0" } 
  },
  "sub-title": { "tag": "", "html": "", "attr": [] },
  "items": [
    
    {
      "outer-attr": { "class": "col-12 mb-2" },
      "inner-attr": { "class": "input-group input-group-sm" },
      "items": {
        "1": { "tag": "", "html": "Activity", "attr": { "class": "small input-group-text" } },
        "2": { "tag": "input", "attr": { "type": "text", "name": "activity", "placeholder": "Enter activity name", "class": "form-control", "required": "required", "value": data.activity || "" } }
      }
    },
        {
          "outer-attr": { "class": "col-12 col-sm-6 col-md-4 col-xl-6 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Status", "attr": { "class": "small input-group-text" } },
            "2": { "tag": "select", "attr": { "class": "form-select form-select-sm selectpicker_form_search", "onchange": "lbs5_search(1,1)", "name": "status" }, "option": status_list }
          }
        },
    {
      "outer-attr": { "class": "col-12 mb-2" },
      "inner-attr": { "class": "input-group input-group-sm" },
      "items": {
        "1": { "tag": "", "html": "Sub Activities:", "attr": { "class": "small mb-2 fw-bold" } },

      }
    },
    ...[1,2,3,4,5,6,7,8,9,10].map(i => ({
      "outer-attr": { "class": "col-12 mb-2" },
      "inner-attr": { "class": "input-group input-group-sm" },
      "items": {
        "1": { "tag": "", "html": `Sub Activity ${i}`, "attr": { "class": "small input-group-text " } },
        "2": { "tag": "input", "attr": { "type": "text", "name": `sub_activity_${i}`, "placeholder": `Enter sub activity ${i}`, "class": "form-control", "value": data[`sub_activity_${i}`] || "" } },
        "3": { "tag": "select", "attr": { "class": "form-select form-select-sm w-50p", "name": `sub_status_${i}`, "required": "required" }, "option": status_list },
        // "4": { "tag": "", "html": `Is Parallel ${i}`, "attr": { "class": "small input-group-text " } },
        // "5": { "tag": "select", "attr": { "class": "form-select form-select-sm w-50p", "name": `is_parallel`, "required": "required" }, "option": is_parallel_list }
      }
    })),

    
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
    if(!functions.check_user_permission(loginuserinfo, [50])){ 
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_submit_permission_fail_message(res); }

    var conn = await functions.connectDB();
    if(!conn){ res.status(500).json({ success: false, message: "Unable to connect to database"}); return false; }
          
    const postdata = req.body;

    
    const sqlActivity = `INSERT INTO activity (name, status, adby) VALUES (?, ?, ?)`;
    const valuesActivity = [postdata.activity, postdata.status, loginuserinfo.id];
    const [resultActivity] = await conn.query(sqlActivity, valuesActivity);

    const activityId = resultActivity.insertId;

    
    const subActivities = [];
    for (let i = 1; i <= 10; i++) {
      if(postdata[`sub_activity_${i}`]) {
        subActivities.push([
          activityId,
          postdata[`sub_activity_${i}`],
          postdata[`sub_status_${i}`] || 'Active',
          postdata[`is_parallel_${i}`] || 'No',
          loginuserinfo.id
        ]);
      }
    }

    if(subActivities.length > 0) {
      const sqlSub = `INSERT INTO subactivity (activityid, name, status,is_parallel, adby) VALUES ?`;
      await conn.query(sqlSub, [subActivities]);
    }
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    res.status(201).json({ success: true, message: "Activity and sub-activities created successfully.<script>lbs5_search(1,1)</script>" });

    // // await conn.end();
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
    if(!conn){ return functions.form_create_db_error_message(res); }

    const loginuserinfo = await functions.checkLoginAndGetUserInfo(req, conn);
    if(!loginuserinfo){ 
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_create_login_fail_message(res); }

    if(!functions.check_user_permission(loginuserinfo, [51])){
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_create_permission_fail_message(res);
    }

    const { id } = req.params;
    if(!id) {
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return res.status(400).json({ success: false, message: "Activity ID missing" });
    }

    var data = {
      "status": "Active",
      "activity": "",
      "sub_activities": Array(10).fill().map(() => ({ name: "", status: "Active" }))
    };

    var sql = "SELECT * FROM activity WHERE del=0 AND id = ? LIMIT 1";
    const [rowsd] = await conn.query(sql, [id]);

    if(rowsd.length > 0){
      data.activity = rowsd[0].name || "";
      data.status = rowsd[0].status || "Active";

      var [subRows] = await conn.query(
        "SELECT name, status FROM subactivity WHERE del=0 AND activityid=? ORDER BY id LIMIT 10",
        [id]
      );

      subRows.forEach((row, index) => {
        data.sub_activities[index].name = row.name || "";
        data.sub_activities[index].status = row.status || "Active";
      });
    }

    var status_list = [
      { "k": "Active", "v": "Active", "selected": data.status === "Active" },
      { "k": "Inactive", "v": "Inactive", "selected": data.status === "Inactive" }
    ];

   let sub_activity_html = `<div class="sub-activities-container">`;
    (data.sub_activities.length ? data.sub_activities : [{ name: "", status: "Active" }])
      .forEach((sub, i) => {
        sub_activity_html += `
        <div class="col-12 mb-2 sub-activity-item" data-index="${i + 1}">
          <div class="input-group input-group-sm align-items-stretch">
            <span class="drag-handle input-group-text bg-white text-muted border-end-0" style="cursor: move; width: 35px;">
              <i class="fa-solid fa-up-down-left-right"></i>
            </span>
            <span class="small input-group-text w-120p">Sub Activity ${i + 1}</span>
            <input type="text" name="sub_activity_${i + 1}" class="form-control" 
                  placeholder="Enter sub activity ${i + 1}" 
                  value="${sub.name || ''}">
            <select name="sub_status_${i + 1}" class="form-select form-select-sm w-120p" required>
              <option value="Active" ${sub.status === "Active" ? "selected" : ""}>Active</option>
              <option value="Inactive" ${sub.status === "Inactive" ? "selected" : ""}>Inactive</option>
            </select>
          <!--  <span class="small input-group-text w-120p">Is Parallel ${i + 1}</span>
            <select name="is_parallel_${i + 1}" class="form-select form-select-sm w-120p" required>
              <option value="No" ${sub.is_parallel === "No" ? "selected" : ""}>No</option>
              <option value="yes" ${sub.is_parallel === "yes" ? "selected" : ""}>yes</option>
            </select> -->
          </div>
        </div>`;
      });

    sub_activity_html += `</div>`;

    sub_activity_html += `
    <script src="https://cdn.jsdelivr.net/npm/sortablejs@1.15.2/Sortable.min.js"></script>
    <script>
      setTimeout(() => {
        const container = document.querySelector(".sub-activities-container");
        if (container && typeof Sortable !== "undefined") {
          Sortable.create(container, {
            handle: ".drag-handle",
            animation: 150,
            ghostClass: "bg-light"
          });
        }
      }, 500); 
    </script>
  `;


    const formdata = {
      "method": "html",
      "type": "",
      "div-id": "modalformdivid",
      "modal": true,
      "form-id": 1000,
      "show-footer": false,
      'modal-dialog-class': ' modal-dialog-medium-size ',
      "modal-content-class": "",
      "form-attr": { "action": "pages/settings/activity/edit/action/" + id, "class": "p-1 row" },
      "title": { "tag": "", "html": "Update Activity", "attr": { "class": "fw-bold h6 text-center pt-1 pb-0 my-0" } },
      "items": [
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Activity", "attr": { "class": "small input-group-text w-100p" } },
            "2": { "tag": "input", "attr": { "type": "text", "name": "activity", "placeholder": "Enter activity name", "class": "form-control", "required": "required", "value": data.activity } }
          }
        },
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "input-group input-group-sm" },
          "items": {
            "1": { "tag": "", "html": "Status", "attr": { "class": "small input-group-text w-100p" } },
            "2": { "tag": "select", "attr": { "class": "form-select form-select-sm", "name": "status", "required": "required" }, "option": status_list }
          }
        },
        {
          "outer-attr": { "class": "col-12 mb-2" },
          "inner-attr": { "class": "" },
          "items": {
            "1": { "tag": "", "html": "Sub Activities:", "attr": { "class": "small mb-2 fw-bold" } },
            "2": { "tag": "", "html": sub_activity_html, "attr": {} }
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
    return true;

  } catch (error) {
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    res.status(500).json({ success: false, message: "Server Error: " + error.message });
    return false;
  }
};




// ------------------------------------------------------------------------------
// Edit item
// ------------------------------------------------------------------------------
export const EditAction = async (req, res) => {
  try {
    const conn = await functions.connectDB();
    if (!conn) return functions.form_submit_db_error_message(res);

    const loginuserinfo = await functions.checkLoginAndGetUserInfo(req, conn);
    if (!loginuserinfo) {
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_submit_login_fail_message(res);
    }
    if (!functions.check_user_permission(loginuserinfo, [51])){
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_submit_permission_fail_message(res);
    }

    const { id } = req.params;
    const postdata = req.body;

    if (!id || !postdata.activity || !postdata.status) {
      functions.closeDB(conn);
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    await conn.query(
      "UPDATE activity SET name = ?, status = ?, upby = ?, upon = NOW() WHERE del=0 AND id = ?",
      [postdata.activity, postdata.status, loginuserinfo.id, id]
    );

    const subActivities = [];
    Object.keys(postdata).forEach(key => {
      if (key.startsWith("sub_activity_")) {
        const index = key.split("_")[2];
        const name = postdata[`sub_activity_${index}`]?.trim();
        const is_parallel = postdata[`is_parallel_${index}`] || "No";
        const status = postdata[`sub_status_${index}`] || "Active";
        if (name) subActivities.push({ name,is_parallel, status });
      }
    });
    const [existingSubs] = await conn.query("SELECT id FROM subactivity WHERE del=0 AND activityid=? ORDER BY sort_order ASC, id ASC", [id]);

  
    if (existingSubs.length > subActivities.length) {
      const idsToDelete = existingSubs.slice(subActivities.length).map(s => s.id);
      if (idsToDelete.length)
        await conn.query("UPDATE subactivity SET del=1 WHERE id IN (?)", [idsToDelete]);
    }

    for (let i = 0; i < subActivities.length; i++) {
      const sub = subActivities[i];
      const order = i + 1;
      if (existingSubs[i]) {
        await conn.query(
          "UPDATE subactivity SET name=?,is_parallel=?, status=?, sort_order=?, upby=?, upon=NOW() WHERE id=?",
          [sub.name,sub.is_parallel || "No", sub.status, order, loginuserinfo.id, existingSubs[i].id]
        );
      } else {
        await conn.query(
          "INSERT INTO subactivity (activityid, name,is_parallel, status, sort_order, adby, adon, del) VALUES (?, ?, ?, ?, ?, NOW(), 0)",
          [id, sub.name,sub.is_parallel || "No", sub.status, order, loginuserinfo.id]
        );
      }
    }

    functions.closeDB(conn);
    res.status(201).json({ success: true, message: "Updated successfully.<script>lbs5_search(1,1)</script>" });
    return true;

  } catch (error) {
    if (typeof conn !== "undefined") functions.closeDB(conn);
    res.status(500).json({ success: false, message: "Server Error: " + error.message });
    return false;
  }
};



// ------------------------------------------------------------------------------
// Edit from
// ------------------------------------------------------------------------------
export const DeleteForm = async (req, res) => {
  try {
    const conn = await functions.connectDB();
    if(!conn) return functions.form_create_db_error_message(res);

    const loginuserinfo = await functions.checkLoginAndGetUserInfo(req, conn);
    if(!loginuserinfo) {
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_create_login_fail_message(res);
    }

    if(!functions.check_user_permission(loginuserinfo, [52])) {
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_create_permission_fail_message(res);
    }

    const { id } = req.params;
    if(!id) {
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return res.status(400).json({ success: false, message: "Activity ID missing" });
    }

    const formdata = {
      method: "html",
      type: "",
      "div-id": "modalformdivid",
      modal: true,
      "form-id": 1000,
      "show-footer": false,
      "modal-content-class": "",
      "form-attr": { action: "pages/settings/activity/delete/action/" + id, class: "p-1" },
      title: { tag: "", html: "Delete Activity", attr: { class: "fw-bold h6 text-center pt-1 pb-0 my-0" } },
      "sub-title": { tag: "", html: "", attr: [] },
      items: [
        {
          "outer-attr": { class: "col-12 mb-2" },
          items: {
            1: { tag: "", html: "Are you sure you want to delete this activity and all its subactivities?", attr: { class: "col-12 mb-4" } }
          }
        },
        {
          "outer-attr": { class: "col-12 mb-2 text-center pt-2" },
          items: [
            { tag: "button", html: `<i class="fas fa-trash"></i> Delete`, attr: { class: "btn btn-sm btn-danger me-2 w-140p", type: "submit" } },
            { tag: "button", html: `<i class="fas fa-times"></i> Cancel`, attr: { class: "btn btn-sm btn-secondary me-2 w-140p", type: "button", "data-bs-dismiss": "modal" } }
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
    res.status(500).json({ success: false, message: "Server Error: " + error.message });
    return false;
  }
};


// ------------------------------------------------------------------------------
// Delete item
// ------------------------------------------------------------------------------
export const DeleteAction = async (req, res) => {
  try {
    const conn = await functions.connectDB();
    if(!conn) return functions.form_submit_db_error_message(res);

    const loginuserinfo = await functions.checkLoginAndGetUserInfo(req, conn);
    if(!loginuserinfo) {
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_submit_login_fail_message(res);
    }

    if(!functions.check_user_permission(loginuserinfo, [52])) {
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return functions.form_submit_permission_fail_message(res);
    }

    const { id } = req.params;
    if(!id){
      if (typeof conn !== 'undefined') { functions.closeDB(conn); }
      return res.status(400).json({ success: false, message: "Activity ID missing" });
    }

    await conn.query("UPDATE subactivity SET del=1, upby=?, upon=NOW() WHERE activityid=?", [loginuserinfo.id, id]);

    await conn.query("UPDATE activity SET del=1, upby=?, upon=NOW() WHERE id=?", [loginuserinfo.id, id]);
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    res.status(201).json({ success: true, message: "Activity and its subactivities deleted successfully.<script>lbs5_search(1,1)</script>" });

    // // await conn.end();
    return true;

  } catch (error) {
    if (typeof conn !== 'undefined') { functions.closeDB(conn); }
    res.status(500).json({ success: false, message: "Server Error: " + error.message });
    return false;
  }
};