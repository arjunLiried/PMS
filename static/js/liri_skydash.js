
const liri_skydash_main_menu = {
  "nav_main_menu_main_selected": "7000",
  "nav_main_menu_sub_selected": "1000",
  "search": "",
  "main_title": "OEN Project Management",
  "logo_url": "images/newimage.png",
  "logo_url_wide": "images/left_menu_logo_wide.png",
  "logo_url_small": "images/newimage.png",
  "logo_url_icon": "images/newimage.png",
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
            "title": "My Schedules",
            "top-title": "Dashboard",
            "url": "pages/dashboard/search/form",
            "search": ""
        },
          "2": {
            "id": 2000,
            "permid": [2],
            "title": "Projects",
            "top-title": "Summary - Projects",
            "url": "pages/project/summary/search/form",
            "search": "redirectfrom=summary"
        },
        "3": {
            "id": 3000,
            "permid": [3],
            "title": "Assignments",
            "top-title": "Summary - Assignments",
            "url": "pages/assignment/summary/search/form",
            "search": ""
        },
        "4": {
            "id": 4000,
            "permid": [4],
            "title": "Maintenance",
            "top-title": "Summary - Maintenance",
            "url": "pages/maintenance/summary/search/form",
            "search": ""
        },
      }
    },
    // {
    //   "id": 1000,
    //   "title": "Summary",
    //   "icon": "fas fa-file-circle-check",
    //   "items": {
    //     "2": {
    //         "id": 2000,
    //         "permid": [2],
    //         "title": "Projects",
    //         "top-title": "Summary - Projects",
    //         "url": "pages/project/summary/search/form",
    //         "search": "redirectfrom=summary"
    //     },
    //     "3": {
    //         "id": 3000,
    //         "permid": [3],
    //         "title": "Assignments",
    //         "top-title": "Summary - Assignments",
    //         "url": "pages/assignment/summary/search/form",
    //         "search": ""
    //     },
    //     "4": {
    //         "id": 4000,
    //         "permid": [4],
    //         "title": "Maintenance",
    //         "top-title": "Summary - Maintenance",
    //         "url": "pages/maintenance/summary/search/form",
    //         "search": ""
    //     },
    //   }
    // },
    {
      "id": 2000,
      "title": "Project",
      "icon": "fas fa-list-check",
      "items": {
        "0": {
            "id": 5000,
            "permid": [9],
            "title": "Dashboard",
            "top-title": "Project Dashboard",
            "url": "pages/project/summary/search/form",
            "search": ""
        },
        "1": {
            "id": 1000,
            "permid": [5, 10, 11, 12, 13, 14, 15, 16, 17, 18],
            "title": "Projects List",
            "top-title": "Projects List",
            "url": "pages/project/projectwise/search/form",
            "search": ""
        },
        "2": {
            "id": 2000,
            "permid": [6,10, 11, 12, 13, 14, 15, 16, 17, 18],
            "title": "Project Schedules",
            "top-title": "Project Schedules",
            "url": "pages/project/schedule/search/form",
            "search": ""
        },
        "3": {
            "id": 4000,
            "permid": [8],
            "title": "Schedule Report",
            "top-title": "Schedule Report",
            "url": "pages/project/schedulereport/search/form",
            "search": ""
        },
        
        "4": {
            "id": 3000,
            "permid": [7],
            "title": "Project Log",
            "top-title": "Project Log",
            "url": "pages/project/logreport/search/form",
            "search": ""
        },
        "5": {
            "id": 6000,
            "permid": [6,10, 11, 12, 13, 14, 15, 16, 17, 18],
            "title": "Update Schedules",
            "top-title": "Update Schedules",
            "url": "pages/project/multischedule/search/form",
            "search": ""
        },
        
      }
    },
    {
      "id": 8000,
      "title": "Project BOM",
      "icon": "fa-solid fa-clipboard-list",
      "items": {
        // "0": {
        //     "id": 1000,
        //     "permid": [9],
        //     "title": "Dashboard",
        //     "top-title": "Project Dashboard",
        //     "url": "pages/project/summary/search/form",
        //     "search": ""
        // },
        // "2": {
        //     "id": 2000,
        //     "permid": [6,10, 11, 12, 13, 14, 15, 16, 17, 18],
        //     "title": "Project BOM",
        //     "top-title": "Project BOM",
        //     "url": "pages/bom/bom/search/form",
        //     "search": ""
        // },
        "3": {
            "id": 3000,
            "permid": [6,10, 11, 12, 13, 14, 15, 16, 17, 18],
            "title": "BOM",
            "top-title": "First Stage",
            "url": "pages/bom/firststage/search/form",
            "search": ""
        },
        // "4": {
        //     "id": 4000,
        //     "permid": [6,10, 11, 12, 13, 14, 15, 16, 17, 18],
        //     "title": "Second Stage",
        //     "top-title": "Second Stage",
        //     "url": "pages/bom/secondstage/search/form",
        //     "search": ""
        // },
      }
    },
    {
      "id": 3000,
      "title": "Maintenance",
      "icon": "fas fa-screwdriver-wrench",
      "items": {
        "0": {
            "id": 5000,
            "permid": [30],
            "title": "Dashboard",
            "top-title": "Breakdown Dashboard",
            "url": "pages/maintenance/summary/search/form",
            "search": ""
        },
        "11": {
            "id": 1000,
            "permid": [30, 32, 33, 34, 35, 36, 37],
            "title": "Machines List",
            "top-title": "Machine Wise",
            "url": "pages/maintenance/machine/search/form",
            "search": ""
        },
        "2": {
            "id": 2000,
            "permid": [31,32, 33, 34, 35, 36, 37],
            "title": "All Breakdowns",
            "top-title": "Breakdown Wise",
            "url": "pages/maintenance/schedule/search/form",
            "search": ""
        },
        "3": {
            "id": 3000,
            "permid": [30],
            "title": "Breakdown Logs",
            "top-title": "Logs Report",
            "url": "pages/maintenance/logreport/search/form",
            "search": ""
        },
        "4": {
            "id": 4000,
            "permid": [30],
            "title": "Breakdown Report",
            "top-title": "Breakdown Report",
            "url": "pages/maintenance/schedulereport/search/form",
            "search": ""
        },
      }
    },
    {
      "id": 4000,
      "title": "Assigment",
      "icon": "fas fa-wallet",
      "items": {
        "0": {
            "id": 5000,
            "permid": [41],
            "title": "Dashboard",
            "top-title": "Assignment Dashboard",
            "url": "pages/assignment/summary/search/form",
            "search": ""
        },
        "1": {
            "id": 1000,
            "permid": [41, 43, 44, 45, 46, 47, 48],
            "title": "Assigment List",
            "top-title": "Assigment Wise",
            "url": "pages/assignment/assignment/search/form",
            "search": ""
        },
        // "2": {
        //     "id": 2000,
        //     "permid": [42],
        //     "title": "Schedule Wise",
        //     "top-title": "Schedule Wise",
        //     "url": "pages/dashboard/dashboard_search.html",
        //     "search": ""
        // },
        "3": {
            "id": 3000,
            "permid": [41, 48],
            "title": "Assigment Logs",
            "top-title": "Logs Report",
            "url": "pages/assignment/assignmentlog/search/form",
            "search": ""
        },
        "4": {
            "id": 4000,
            "permid": [41],
            "title": "Assigment Report",
            "top-title": "Schedule Report",
            "url": "pages/assignment/schedulereport/search/form",
            "search": ""
        },
      }
    },
    {
      "id": 5000,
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
            "url": "pages/settings/permission/search/form",
            "search": ""
        },
        "4": {
            "id": 4000,
            "permid": [53, 54, 55, 56],
            "title": "Holidays",
            "top-title": "Settings - Holidays",
            "url": "pages/settings/holidays/search/form",
            "search": ""
        },
        "5": {
            "id": 5000,
            "permid": [53, 54, 55, 56],
            "title": "Weekoff",
            "top-title": "Settings - Weekoff",
            "url": "pages/settings/weekoff/search/form",
            "search": ""
        },
      }
    },
    // {
    //   "id": 6000,
    //   "title": "Profile",
    //   "icon": "fas fa-user",
    //   "items": {
    //     "1": {
    //         "id": 1000,
    //         "permid": [1],
    //         "title": "Profile",
    //         "top-title": "User - Profile",
    //         "url": "pages/dashboard/dashboard_search.html",
    //         "search": ""
    //     },
    //   }
    // },
  ]
};

function liri_skydash_combine_relative_url(path, queryString) {
  return queryString ? `${path}?${queryString}` : path;
}

function liri_skydash_footer_copyright_text(){
  return `Copyright © `+new Date().getFullYear()+`. All rights reserved.`;
}

function liri_skydash_create_footer(){
  $('#liri_skydash_divid_footer').html(`
    <div class="d-sm-flex justify-content-center justify-content-sm-between">
            <span class="text-muted text-center text-sm-left d-block d-sm-inline-block">`+liri_skydash_footer_copyright_text()+`</span>
            <span class="text-muted float-none float-sm-right d-block mt-1 mt-sm-0 text-center ">Maintained By <a href="https://liried.com" target="_blank" class="text-decoration-none">Liried Tech Private Limited</a></span>
          </div>`);
}

function liri_skydash_create_menu_top(){      
  $('link[rel="shortcut icon"]').attr('hef', _vc(liri_skydash_main_menu['logo_url_icon']));
  var top_nav_text = `
  <div class="text-center navbar-brand-wrapper d-flex align-items-center justify-content-start">
    <a class="navbar-brand brand-logo" href="/"><img src="`+_vc(liri_skydash_main_menu['logo_url'])+`" class="me-2"
        alt="logo" /></a>
        <div class="h4 my-0 pt-1 fw-bold">Automation</div>
    <a class="navbar-brand brand-logo-mini" href="/"><img src="`+_vc(liri_skydash_main_menu['logo_url_small'])+`"
        alt="logo" /></a>
  </div>
  <div class="navbar-menu-wrapper d-flex align-items-center justify-content-end">
    <button class="navbar-toggler navbar-toggler align-self-center" type="button" data-toggle="minimize">
      <span class="icon-menu"></span>
    </button>
    <ul class="navbar-nav mr-lg-2">
      <li class="nav-item nav-search d-none d-lg-block">
        <div class="h4 my-0 fw-bold" style="color: #212529;" id="liri_skydash_divid_top_nav_title"></div>
      </li>
    </ul>
    <ul class="navbar-nav navbar-nav-right">
    <li class="nav-item d-none d-md-block me-3">
        <img src="` + _vc(liri_skydash_main_menu['logo_url_wide'] ) + `" alt="Wide Logo" class="img-fluid"  style="max-width: 180px; height: 25px;" />
      </li>
      <li class="nav-item nav-profile dropdown">
        <a class="nav-link dropdown-toggle" href="#" data-bs-toggle="dropdown" id="profileDropdown">
          <i class="fas fa-user-circle h4 m-0"></i>
        </a>
        <div class="dropdown-menu dropdown-menu-right navbar-dropdown" aria-labelledby="profileDropdown">
         <a class="dropdown-item" onclick="`+_vc(liri_skydash_main_menu['logout_onclick'])+`">
            <i class="fas fa-user text-primary"></i>
            Profile
          </a>
          <a class="dropdown-item" onclick="`+_vc(liri_skydash_main_menu['logout_onclick'])+`">
            <i class="ti-power-off text-primary"></i>
            Logout
          </a>
         
        </div>
      </li>
    </ul>
    <button class="navbar-toggler navbar-toggler-right d-lg-none align-self-center" type="button"
      data-toggle="offcanvas">
      <span class="icon-menu"></span>
    </button>
  </div>
  `;
  $('#liri_skydash_divid_top_nav').html(top_nav_text);
      $('[data-toggle="minimize"]').on("click", function() {
      if ((body.hasClass('sidebar-toggle-display')) || (body.hasClass('sidebar-absolute'))) {
        body.toggleClass('sidebar-hidden');
      } else {
        body.toggleClass('sidebar-icon-only');
      }
    });
}