// Creates table type1 or type2 or type3
// created to use with boostrap 5 plugin
// User xlsx.full.min.js and filesaver.js for exporting files 
// type='1' ------- Table with two columns used for specs like user details and all
// type='2' ------- Table with multiple columns used for displaying reports or any data
// type='3' ------- Table with multiple columns and sum/avg value of specified at the bottom
// data: json encoded parameters passsed to create columns

//----------- data parameters to be passed to create table --------//
// 'outer-div'	: name of outer div in which table is to be created
// 'type' 		: type of table to be created
// 'cols'		: columns count of table (not applicable for type 1)

// 'title'		: (optional) title of table to be created 
// 'title-class': (optional) class of title of table
// 'class'		: (optional) class of table to be created 'table' class will be added by default
// 'id'			: (optional) id of table to be created 'table'
// 'method'		: (optional) append/prepend or default html option to be done with table on outer div.

// 'thead/tbody': data to be included in table header/body division thead (not applicable for type 1)
// 		   		: '<any value>'	: identification for row (not applicable for type 1)
//				: 				: 'attr'	: <attr name>: <attr val> (optional) any attribute row supported 
//																		(not applicable for type 1)
//				: 				: '<column index>'	: Index of column between 0 and (cols-1) (not applicable for type 1)
//				: 				:					: 'attr'	: <attr name>: <attr val> (optional) any attribute table cell 
//																				(not applicable for type 1)
//				: 				:					: 'value'	: cell content (not applicable for type 1)

// 'avg'		: '<column index>': true/false		: whether average to be displayed at bottom (not applicable for type 3)
// 'sum'		: '<column index>': true/false		: whether sum to be displayed at bottom (not applicable for type 3)

// 'value'		: data to be displayed ib table (applicable only for type 1)
//				: <any value>	: identification for row  (applicable only for type 1)
//				: 				: 'attr'			: <attr name>: <attr val> (optional) any attribute row supported 
//				: 				: 'label'			: 'value'   :label of row(applicable only for type 1)
//				: 				: 'label'			: 'attr'	:  <attr name>: <attr val> 
//													(optional) any attribute table cel of label (applicable only for type 1)
//				: 				: 'value'			: 'value'   :label of row(applicable only for type 1)
//				: 				: 'value'			: 'attr'	:  <attr name>: <attr val> 
//													(optional) any attribute table cel of label (applicable only for type 1)

//main-div		: main div containing whole table which is reloaded in pagination
//prev_url		: previous page load url
//next_url		: next page load url
//sub-title		: sub-title for table
//sub-title-class; subtitle class for the table




// Load results 
// 'outer-div'	: name of outer div in which table is to be created
// 'type' 		: type of table to be created
// 'cols'		: columns count of table (not applicable for type 1)

// 'title'		: (optional) title of table to be created 
// 'download-xlsx': (optional) True, Enable download as excel
// 'title-class': (optional) class of title of table
// 'class'		: (optional) class of table to be created 'table' class will be added by default
// 'id'			: (optional) id of table to be created 'table'
// 'method'		: (optional) append/prepend or default html option to be done with table on outer div.
// 'attr'		: attributes of all result container
// 'item' 		: <any valye>	:'attr'	 attributes of result item container
// 'item' 		: <any valye>	:'inner-attr'	: attributes of all result container inner div
// 'item' 		: <any valye>	:'left/right'	: 'attr'	: attributes of left/right container
// 'item' 		: <any valye>	:'left/right'	: 'item'	: <any value> : 'attr' 		attributes of item
// 'item' 		: <any valye>	:'left/right'	: 'item'	: <any value> : 'value' 	value of item
$( document ).ready(function() {
$('body').append('<div class="modal fade" id="create_bs_table_modal" tabindex="-1" role="dialog" aria-hidden="true"><div class="modal-dialog modal-lg" role="document"><div class="modal-content"><div class="modal-header"><h6 class="modal-title" id="create_bs_table_modal_title"></h6><button type="button" class="close" data-dismiss="modal" aria-label="Close"><span aria-hidden="true">&times;</span></button></div><div class="modal-body" id="create_bs_table_modal_body"></div><div class="modal-footer"><button type="button" class="btn btn-outline-secondary btn-sm" data-dismiss="modal"><i class="fas fa-times"></i> Close Window</button></div></div></div></div>');
});
function create_bs_table(data){
	if(create_bs_table_var_check(data['modal'])){
		data['outer-div']='create_bs_table_modal_body';
		$("#create_bs_table_modal_title").html('<div class="col-12 p-0 '
			+create_bs_table_var_check(data['title-class'])+'">'
			+create_bs_table_var_check(data['title'])+'</div>');
		if(create_bs_table_var_check(data['title-class'])){delete data['title-class'];}
		if(create_bs_table_var_check(data['title'])){delete data['title'];}
		$('#create_bs_table_modal').modal('show');
	}
	
	if(!create_bs_table_var_check(data['id'])){
		data['id']="liri_table_"+Math.floor(Math.random() * 10000000);
	}
	
	if(data['outer-div']!== undefined && data['type']!== undefined){
		if(data['outer-div'] && data['type']){
			var table_content=""; var temp_id=data['outer-div']+'_'+Math.round(Math.random( )*10000);
			// Create table type 1
			if(data['type']==1 && data['value']!== undefined){
				$.each(data['value'], function( key, value ) {
					table_content=table_content+'<tr ';
					if(create_bs_table_var_check(value['attr'])){
						$.each(value['attr'], function( attr, attr_val) {
							table_content=table_content+' '+attr+'="'+attr_val+'"';
						});
					}
					table_content=table_content+'><td ';
					if(create_bs_table_var_check(value['label']['attr'])){
						$.each(value['label']['attr'], function( attr, attr_val) {
							table_content=table_content+' '+attr+'="'+attr_val+'"';
						});
					}
					table_content=table_content+'>'+create_bs_table_var_check(value['label']['value'])+'</td><th ';
					if(create_bs_table_var_check(value['value']['attr'])){
						$.each(value['value']['attr'], function( attr, attr_val) {
							table_content=table_content+' '+attr+'="'+attr_val+'"';
						});
					}
					table_content=table_content+'>'+create_bs_table_var_check(value['value']['value'])+'</th></tr> ';
				});
			}else if((data['type']==2 || data['type']==3) && data['cols']!== undefined && (create_bs_table_var_check(data['thead'])
					|| create_bs_table_var_check(data['tbody']))){
				// Create table type 2 or 3 thead
				if(create_bs_table_var_check(data['thead'])){
					table_content=table_content+'<thead>';
					$.each(data['thead'], function( key, value ) {
						table_content=table_content+'<tr ';
						if(create_bs_table_var_check(value['attr'])){
							$.each(value['attr'], function( attr, attr_val) {
								table_content=table_content+' '+attr+'="'+attr_val+'"';
							});
						}
						table_content=table_content+'>';
						for(i=0; i< data['cols']; i++) {
							if(create_bs_table_var_check(value[i])){
								table_content=table_content+'<td ';

								if(create_bs_table_var_check(value[i]['attr'])){
									if(create_bs_table_var_check(value[i]['attr']['class'])){
										value[i]['attr']['class']=value[i]['attr']['class']+' '+temp_id+'_col_'+i+' ';
									}else{
										table_content=table_content+' class="'+temp_id+'_col_'+i+' " ';
									}
									$.each(value[i]['attr'], function( attr, attr_val) {
										table_content=table_content+' '+attr+'="'+attr_val+'"';
									});
								}else{
									table_content=table_content+' class="'+temp_id+'_col_'+i+' " ';
								}
								table_content=table_content+'>'
									+create_bs_table_var_check(value[i]['value'])+'</td>';
							}else{
//								table_content=table_content+'<td></td>';
							}
						}
						table_content=table_content+'</tr>';
					});
					table_content=table_content+'</thead>';
				}
				// Create table type 2 or 3 hide buttons
				if(!create_bs_table_var_check(data['hide-hide-btn'])){
					table_content=table_content+'<tbody class="d-print-none">';
						table_content=table_content+'<tr class="d-print-none">';
						for(i=0; i< data['cols']; i++) {
							table_content=table_content+`
								<td class="`+temp_id+`_col_`+i+` p-0" onclick="$('.`+temp_id+`_col_`+i+`').hide();">
									<button class="btn btn-secondary m-0 rounded-0 w-100" style="padding: 1px;">
										<i class='fa-solid fa-eye-slash' style="font-size: 8px !important;"></i>
									</button>
								</td>`;
						}
						table_content=table_content+'</tr>';
					table_content=table_content+'</tbody>';
				}
				// Create table type 2 or 3 tbody
				if(create_bs_table_var_check(data['tbody'])){
					table_content=table_content+'<tbody>';
					$.each(data['tbody'], function( key, value ) {
						table_content=table_content+'<tr ';
						if(create_bs_table_var_check(value['attr'])){
							$.each(value['attr'], function( attr, attr_val) {
								table_content=table_content+' '+attr+'="'+attr_val+'"';
							});
						}
						table_content=table_content+'>';
						for(i=0; i< data['cols']; i++) {
							if(create_bs_table_var_check(value[i])){
								table_content=table_content+'<td ';

								if(create_bs_table_var_check(value[i]['attr'])){
									if(create_bs_table_var_check(value[i]['attr']['class'])){
										value[i]['attr']['class']=value[i]['attr']['class']+' '+temp_id+'_col_'+i+' ';
									}else{
										table_content=table_content+' class="'+temp_id+'_col_'+i+'" ';
									}
									$.each(value[i]['attr'], function( attr, attr_val) {
										table_content=table_content+' '+attr+'="'+attr_val+'"';
									});
								}else{
									table_content=table_content+' class="'+temp_id+'_col_'+i+' " ';
								}
								table_content=table_content+'>'
									+create_bs_table_var_check(value[i]['value'])+'</td>';
							}else{
//								table_content=table_content+'<td></td>';
							}
						}
						table_content=table_content+'</tr>';
					});
					table_content=table_content+'</tbody>';
				}
				

				// type 3 consolidation
				if(data['type']==3){
					if(create_bs_table_var_check(data['tbody']) 
						&& (create_bs_table_var_check(data['sum']) || create_bs_table_var_check(data['avg']))){
						// find sum
						var avg=[]; var sum=[]; var row_count=0;
						$.each(data['tbody'], function( key, value ) {
							$.each(value, function( key1, value1 ) {
								if(sum[key1]=== undefined){sum[key1]=0;}
								sum[key1]=Number(sum[key1])+Number(value1['value']);
							});
							row_count++;
						});
						//find average
						$.each(sum, function( key, value ) {
							avg[key]=Math.round(Number(value)/Number(row_count)*100)/100;
							sum[key]=Math.round(Number(value)*100)/100;
						});
						
						//display sum and average
						table_content=table_content+'<thead>';
						//display sum
						if(create_bs_table_var_check(data['sum'])){
							table_content=table_content+'<tr>';
							for(i=0; i< data['cols']; i++) {
								if(create_bs_table_var_check(sum[i]) && create_bs_table_var_check(data['sum'][i])){
									table_content=table_content+'<td class="text-end '+temp_id+'_col_'+i+'">'
										+create_bs_table_var_check(sum[i])+'</td>';
								}else{
									table_content=table_content+'<td class="text-end '+temp_id+'_col_'+i+'"></td>';
								}
							}
							table_content=table_content+'</tr>';
						}
						//display average
						if(create_bs_table_var_check(data['avg'])){
							table_content=table_content+'<tr>';
							for(i=0; i< data['cols']; i++) {
								if(create_bs_table_var_check(avg[i]) && create_bs_table_var_check(data['avg'][i])){
									table_content=table_content+'<td class="text-end '+temp_id+'_col_'+i+' ">'
										+create_bs_table_var_check(avg[i])+'</td>';
								}else{
									table_content=table_content+'<td class="text-end '+temp_id+'_col_'+i+'"></td>';
								}
							}
							table_content=table_content+'</tr>';
						}
						table_content=table_content+'</thead>';
					}
				}
				
			}


			//create nav prev_next buttons
			var temp_nav='';
			if(create_bs_table_var_check(data['main-div']) && (create_bs_table_var_check(data['prev_url']) 
					|| create_bs_table_var_check(data['next_url']))){
				temp_nav=temp_nav+'<div class="container-fluid"><div class="row"><div class="col-6 py-2 px-1 d-print-none">';
				if(create_bs_table_var_check(data['prev_url'])){
					temp_nav=temp_nav+'<button type="button" class="btn btn-outline-dark btn-sm" '
						+' onclick="$(\'#'+data['main-div']+'\').load(\''+data['prev_url']+'\');" >'
						+'<i class="fas fa-arrow-left"></i> Prev</button>';
				}
				temp_nav=temp_nav+'</div>';
				temp_nav=temp_nav+'<div class="col-6 py-2 px-1 d-print-none text-end">';
				if(create_bs_table_var_check(data['next_url'])){
					temp_nav=temp_nav+'<button type="button" class="btn btn-outline-dark btn-sm" '
						+' onclick="$(\'#'+data['main-div']+'\').load(\''+data['next_url']+'\');" >'
						+'Next <i class="fas fa-arrow-right"></i></button>';
				}
				temp_nav=temp_nav+'</div></div></div>';
			}
			//create nav prev_next buttons
			if(create_bs_table_var_check(data['main-div']) && (create_bs_table_var_check(data['prev_onclick']) 
					|| create_bs_table_var_check(data['next_onclick']))){
						// console.log(data);
				temp_nav=temp_nav+'<div class="container-fluid"><div class="row"><div class="col-6 py-2 px-1 d-print-none">';
				if(create_bs_table_var_check(data['prev_onclick'])){
					temp_nav=temp_nav+'<button type="button" class="btn btn-outline-dark btn-sm" '
						+' onclick="'+data['prev_onclick']+'" ><i class="fas fa-arrow-left"></i> Prev</button>';
				}
				temp_nav=temp_nav+'</div>';
				temp_nav=temp_nav+'<div class="col-6 py-2 px-1 d-print-none text-end">';
				if(create_bs_table_var_check(data['next_onclick'])){
					temp_nav=temp_nav+'<button type="button" class="btn btn-outline-dark btn-sm" '
						+' onclick="'+data['next_onclick']+'" >Next <i class="fas fa-arrow-right"></i></button>';
				}
				temp_nav=temp_nav+'</div></div></div>';
			}
			//create nav pagination buttons
			if(create_bs_table_var_check(data['main-div']) && create_bs_table_var_check(data['search_form_id']) 
				&& create_bs_table_var_check(data['current_page']) && create_bs_table_var_check(data['total_no_pages']) ){
				temp_nav=temp_nav+'<div class="container-fluid"><div class="row"><div class="col-12 col-sm-6 py-2 px-1 d-print-none text-start">';

				temp_nav=temp_nav+'<select class="btn btn-outline-secondary btn-sm me-1" onchange="lbs5_search(\''+data['search_form_id']+'\', $(this).val())">';

				var total_no_pages=Number(create_bs_table_var_check(data['total_no_pages']));
				var current_page=Number(create_bs_table_var_check(data['current_page']));
				if(total_no_pages<=100){
					for (let i = 1; i <= total_no_pages ; i++) {
						temp_nav=temp_nav+'<option value="'+i+'"';
						if(i==current_page){ temp_nav=temp_nav+' selected ';}
						temp_nav=temp_nav+'>Page '+i+' of '+total_no_pages+'</option>';
					}
				}else{
					var current_page_start=Math.round(current_page/50)-1; current_page_start=current_page_start*50-50;
					var current_page_end=Math.round(current_page/50)+1; current_page_end=current_page_end*50+50;
					for (let i = current_page_start; i <= current_page_end && i<=total_no_pages ; i++) {
						if(i<1){ i=1; }
						temp_nav=temp_nav+'<option value="'+i+'"';
						if(i==current_page){ temp_nav=temp_nav+' selected ';}
						temp_nav=temp_nav+'>Page '+i+' of '+total_no_pages+'</option>';
					}
				}
				if(Number(create_bs_table_var_check(data['total_no_pages']))>50){

				}
				temp_nav=temp_nav+'</select>';
				temp_nav=temp_nav+'<button type="button" class="btn btn-outline-secondary btn-sm me-1" '+disabled_btn
					+' onclick="lbs5_search(\''+data['search_form_id']+'\', \''+data['current_page']+'\');" >'
					+'<i class="fas fa-sync"></i> Refresh</button>';
					
				temp_nav=temp_nav+'</div>';
				temp_nav=temp_nav+'<div class="col-12 col-sm-6 py-2 px-1 d-print-none text-end">';
				var disabled_btn='';
				if(Number(create_bs_table_var_check(data['current_page']))>1){ disabled_btn=''; }else{ disabled_btn='disabled'; }
				temp_nav=temp_nav+'<button type="button" class="btn btn-outline-secondary btn-sm me-1" '+disabled_btn
					+' onclick="lbs5_search(\''+data['search_form_id']+'\', \''+(Number(data['current_page'])-1)+'\');" >'
					+'<i class="fas fa-arrow-left"></i> Prev</button>';
				
				if(Number(create_bs_table_var_check(data['total_no_pages']))>Number(create_bs_table_var_check(data['current_page']))){
					 disabled_btn=''; }else{ disabled_btn='disabled'; }
				temp_nav=temp_nav+'<button type="button" class="btn btn-outline-secondary btn-sm" '+disabled_btn
					+' onclick="lbs5_search(\''+data['search_form_id']+'\', \''+(Number(data['current_page'])+1)+'\');" >'
					+'Next <i class="fas fa-arrow-right"></i></button>';
				temp_nav=temp_nav+'</div></div></div>';
			}
			//Insert content to outer div
			table_content='<table class="table '
				+create_bs_table_var_check(data['class'])+'" id="'
				+create_bs_table_var_check(data['id'])+'">'+table_content+'</table>';
			table_content='<div class="container-fluid"><div class="row"><div class="col-12 p-0 '
				+create_bs_table_var_check(data['title-class'])+'">'
				+create_bs_table_var_check(data['title'])+'</div><div class="col-12 p-0 '
				+create_bs_table_var_check(data['sub-title-class'])+'">'
				+create_bs_table_var_check(data['sub-title'])+'</div>'+temp_nav+'<div class="col-12 p-0"><div class="table-responsive">'
				+table_content+'</div></div></div></div>';
			

			if(create_bs_table_var_check(data['download-xlsx'])){
				var file_name="export_report";
				if(create_bs_table_var_check(data['title'])){
					file_name=data['title'];
				}
				table_content=table_content+'<div class="col-12 py-2 d-print-none px-0"><div class="btn btn-outline-secondary btn-sm" '
					+'onclick="create_bs_table_exportabletotxls(\''+data['id']+'\', \''
					+file_name+'\' )"><i class="fas fa-download"></i> Download as excel</div></div>';
			}
			
			// insert table to outer div
			if(create_bs_table_var_check(data['method'])=="append"){
				$('#'+data['outer-div']).append(table_content);
			}else if(create_bs_table_var_check(data['method'])=="prepend"){
				$('#'+data['outer-div']).prepend(table_content);
			}else{
				$('#'+data['outer-div']).html(table_content);
			}
		}
	}
}

function create_bs_table_exportabletotxls(tableid, filename="ExportAsXLSX") {
	var elt = document.getElementById(tableid);
	var wb = XLSX.utils.table_to_book(elt, {sheet:"Sheet JS"});
	XLSX.writeFile(wb, filename+".xlsx");
}


function create_bs_table_excel(filename, tableid){
	var wb = XLSX.utils.table_to_book(document.getElementById(tableid), {sheet:"Report"});
	var wbout = XLSX.write(wb, {bookType:'xlsx', bookSST:true, type: 'binary'});
	saveAs(new Blob([create_bs_table_excel_s2ab(wbout)],{type:"application/octet-stream"}), filename+'.xlsx');
}

function create_bs_table_excel_s2ab(s) {
    var buf = new ArrayBuffer(s.length);
    var view = new Uint8Array(buf);
    for (var i=0; i<s.length; i++) view[i] = s.charCodeAt(i) & 0xFF;
    return buf;
  }


function create_bs_list_results(data){
	if(create_bs_table_var_check(data['modal'])){
		data['outer-div']='create_bs_table_modal_body';
		$("#create_bs_table_modal_title").html('<div class="col-12 p-0 '
			+create_bs_table_var_check(data['title-class'])+'">'
			+create_bs_table_var_check(data['title'])+'</div>');
		if(create_bs_table_var_check(data['title-class'])){delete data['title-class'];}
		if(create_bs_table_var_check(data['title'])){delete data['title'];}
		$('#create_bs_table_modal').modal('show');
	}
	if(data['outer-div']!== undefined){
		if(data['outer-div']){
			var table_content=""; var temp_id=data['outer-div']+'_'+Math.round(Math.random( )*10000);
			// Create list items
			if(create_bs_table_var_check(data['item'])){
				table_content=table_content+'<div class="container-fluid"><div class="row">';
				$.each(data['item'], function( key, value ) {
					var temp_class="";
					if(create_bs_table_var_check(value['attr'])){
						if(create_bs_table_var_check(value['attr']['class'])){
							temp_class=value['attr']['class']; delete value['attr']['class'];
						}
					}
					table_content=table_content+'<div class="'+temp_class+'" ';
					if(create_bs_table_var_check(value['attr'])){
						$.each(value['attr'], function( attr, attr_val) {
							table_content=table_content+' '+attr+'="'+attr_val+'" ';
						});
					}
					table_content=table_content+'><div ';
					if(create_bs_table_var_check(value['inner-attr'])){
						$.each(value['inner-attr'], function( attr, attr_val) {
							table_content=table_content+' '+attr+'="'+attr_val+'" ';
						});
					}
					table_content=table_content+'><div class="row no-gutters">';
					if(create_bs_table_var_check(value['left'])){
						table_content=table_content+'<div ';
						if(create_bs_table_var_check(value['left']['attr'])){
							$.each(value['left']['attr'], function( attr, attr_val) {
								table_content=table_content+' '+attr+'="'+attr_val+'" ';
							});
						}
						table_content=table_content+'>';
						if(create_bs_table_var_check(value['left']['item'])){
							$.each(value['left']['item'], function( key1, value1 ) {
								var temp_tag="div";var temp_item="";
								if(create_bs_table_var_check(value1['tag'])){
									temp_tag=value1['tag']; delete value1['tag'];
								}
								if(create_bs_table_var_check(value1['attr'])){
									$.each(value1['attr'], function( attr, attr_val) {
										temp_item=temp_item+' '+attr+'="'+attr_val+'" ';
									});
								}
								temp_item=temp_item+'>'+create_bs_table_var_check(value1['value'])+'</';
								temp_item='<'+temp_tag+' '+temp_item+temp_tag+'>';
								table_content=table_content+temp_item;
							});
						}
						table_content=table_content+'</div>';
					}
					if(create_bs_table_var_check(value['right'])){
						table_content=table_content+'<div ';
						if(create_bs_table_var_check(value['right']['attr'])){
							$.each(value['right']['attr'], function( attr, attr_val) {
								table_content=table_content+' '+attr+'="'+attr_val+'" ';
							});
						}
						table_content=table_content+'>';
						if(create_bs_table_var_check(value['right']['item'])){
							$.each(value['right']['item'], function( key1, value1 ) {
								var temp_tag="div";var temp_item="";
								if(create_bs_table_var_check(value1['tag'])){
									temp_tag=value1['tag']; delete value1['tag'];
								}
								if(create_bs_table_var_check(value1['attr'])){
									$.each(value1['attr'], function( attr, attr_val) {
										temp_item=temp_item+' '+attr+'="'+attr_val+'" ';
									});
								}
								temp_item=temp_item+'>'+create_bs_table_var_check(value1['value'])+'</';
								temp_item='<'+temp_tag+' '+temp_item+temp_tag+'>';
								table_content=table_content+temp_item;
							});
						}
						table_content=table_content+'</div>';
					}
					table_content=table_content+'</div></div></div>';
				});
				table_content=table_content+'</div></div>';
			}
			//create nav prev_next buttons
			var temp_nav='';
			if(create_bs_table_var_check(data['main-div']) && (create_bs_table_var_check(data['prev_url']) 
					|| create_bs_table_var_check(data['next_url']))){
				temp_nav=temp_nav+'<div class="container-fluid"><div class="row"><div class="col-6 py-2 px-0 d-print-none">';
				if(create_bs_table_var_check(data['prev_url'])){
					temp_nav=temp_nav+'<button type="button" class="btn btn-outline-dark btn-sm" '
						+' onclick="$(\'#'+data['main-div']+'\').load(\''+data['prev_url']+'\');" >'
						+'<i class="fas fa-arrow-left"></i> Prev</button>';
				}
				temp_nav=temp_nav+'</div>';
				temp_nav=temp_nav+'<div class="col-6 py-2 px-0 d-print-none text-end">';
				if(create_bs_table_var_check(data['next_url'])){
					temp_nav=temp_nav+'<button type="button" class="btn btn-outline-dark btn-sm" '
						+' onclick="$(\'#'+data['main-div']+'\').load(\''+data['next_url']+'\');" >'
						+'Next <i class="fas fa-arrow-right"></i></button>';
				}
				temp_nav=temp_nav+'</div></div></div>';
			}
			//create nav prev_next buttons
			if(create_bs_table_var_check(data['main-div']) && (create_bs_table_var_check(data['prev_onclick']) 
					|| create_bs_table_var_check(data['next_onclick']))){
				temp_nav=temp_nav+'<div class="container-fluid"><div class="row"><div class="col-6 py-2 px-0 d-print-none">';
				if(create_bs_table_var_check(data['prev_onclick'])){
					temp_nav=temp_nav+'<button type="button" class="btn btn-outline-dark btn-sm" '
						+' onclick="'+data['prev_onclick']+'" ><i class="fas fa-arrow-left"></i> Prev</button>';
				}
				temp_nav=temp_nav+'</div>';
				temp_nav=temp_nav+'<div class="col-6 py-2 px-0 d-print-none text-end">';
				if(create_bs_table_var_check(data['next_onclick'])){
					temp_nav=temp_nav+'<button type="button" class="btn btn-outline-dark btn-sm" '
						+' onclick="'+data['next_onclick']+'" >Next <i class="fas fa-arrow-right"></i></button>';
				}
				temp_nav=temp_nav+'</div></div></div>';
			}
			//Insert content to outer div
			table_content='<div class="'
				+create_bs_table_var_check(data['class'])+'" id="'
				+create_bs_table_var_check(data['id'])+'">'+table_content+'</div>';
			table_content='<div class="container-fluid"><div class="row"><div class="col-12 p-0 '
				+create_bs_table_var_check(data['title-class'])+'">'
				+create_bs_table_var_check(data['title'])+'</div><div class="col-12 p-0 '
				+create_bs_table_var_check(data['sub-title-class'])+'">'
				+create_bs_table_var_check(data['sub-title'])+'</div>'+temp_nav+'<div class="col-12 p-0"><div class="table-responsive">'
				+table_content+'</div></div></div></div>';
			
			// insert table to outer div
			if(create_bs_table_var_check(data['method'])=="append"){
				$('#'+data['outer-div']).append(table_content);
			}else if(create_bs_table_var_check(data['method'])=="prepend"){
				$('#'+data['outer-div']).prepend(table_content);
			}else{
				$('#'+data['outer-div']).html(table_content);
			}
		}
	}
}















// create modal form from url
function create_bs_table_url(submit_url){
	$.ajax({
	    type: "GET",
	    dataType: "json",
	    url: submit_url,
	    complete: function(response) {
	        serv_res = JSON.parse(response.responseText);
	        create_bs_table(serv_res);
	    }
	});
}
function create_bs_table_var_check(temp){
	var temp1="";
	if(temp!==undefined && temp!=null){
		if(temp!="" || temp=="0"){
			temp1=temp;
		}
	}
	return temp1;
}
