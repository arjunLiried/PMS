/*
var bs_data={
	'method': 'html',
	'type': 'search',
	'modal': true, 
	'modal-dialog-class': '',
	'modal-content-class': '',
	'div-id': 'seacrh_form_div',
	'form-id': 1,
	'form-attr': {'action': 'pages/SearchColor.html'},
	'title': {'tag': '', 'html': '', 'attr': {} },
	'sub-title': {'tag': '', 'html': '', 'attr': {} },
	'back-btn': {'tag': 'button', 'attr': { 'class': 'btn', 'onclick': 'lbs5_search_item_back(1)' }, 'html': 'Back' },
	'items': {
		1: {
			'outer-attr': {},
			'inner-attr': {},
			'items': {
				1: { 'tag': '', 'html': '', 'attr': {}, },
				2: { 'tag': 'select', 'attr': {}, 'option': { 1: {'k': '', 'v': '', 'selected': true},  2: {'k': '', 'v': ''} }, }
			},
		},
		2: {
			'outer-attr': {},
			'inner-attr': {},
			'items': {
				1: { 'tag': '', 'html': '', 'attr': {}, },
				2: { 'tag': 'select', 'attr': {}, 'option': { 1: {'k': '', 'v': '', 'selected': true},  2: {'k': '', 'v': ''} }, }
			},
		},
		3: {
			'outer-attr': {},
			'inner-attr': {},
			'items': {
				1: { 'tag': '', 'html': '', 'attr': {}, },
				2: { 'tag': 'select', 'attr': {}, 'option': { 1: {'k': '', 'v': '', 'selected': true},  2: {'k': '', 'v': ''} }, }
			},
		},
	},
};*/

function post_lbs5_formDataToObject(formData) {
  const obj = {};
  
  formData.forEach((value, key) => {
    if (obj[key]) {
      obj[key] = Array.isArray(obj[key]) ? [...obj[key], value] : [obj[key], value];
    } else {
      obj[key] = value;
    }
  });

  return obj;
}


function post_lbs5_form(form_id, submit_url){
	if($('form#'+form_id).html()!=""){
		var form = $('form#'+form_id)[0];
		var formData = new FormData(form);
		$('form#'+form_id).html("");
		$.ajax({
			type: "POST",
			dataType: "json",
			url: submit_url,
			// data: JSON.stringify(post_lbs5_formDataToObject(formData)), // formData,
			// contentType: "application/json",
			// processData: false,
		    // type: "POST",
		    // dataType: "json",
		    // url: submit_url,
		    data: formData,
		    contentType: false,
		    processData: false,
		    complete: function(response) {
		    	if($("#progressbar-upload").length){ $("#progressbar-upload").addClass("d-none"); }
					serv_res = JSON.parse(response.responseText);
					$("#"+form_id).replaceWith(serv_res['message']);
		    },
		    xhr: function() {
		        var xhr = new window.XMLHttpRequest();
		        xhr.upload.addEventListener("progress", function(evt) {
		            if (evt.lengthComputable && $("#progressbar-upload").length 
		            		&& $("#progressbar-upload-progress").length && $("#progressbar-upload-progress-per").length) {
		            	$("#progressbar-upload").removeClass("d-none");
		                var percentComplete = Math.round(evt.loaded / evt.total * 100);
		                $("#progressbar-upload-progress").css("width", percentComplete+"%");
		                $("#progressbar-upload-progress-per").html(percentComplete+"%");
		            }
		       }, false);
		
		       return xhr;
		    },
		});
	}
}
// function post_lbs5_form(form_id, submit_url, oncomplete="", jsondata={}){
// 	if($('form#'+form_id).html()!=""){
// 		var form = $('form#'+form_id)[0];
// 		var formData = new FormData(form);
		
// 		const jsonObject = post_lbs5_formDataToObject(formData);
		
// 		$('form#'+form_id).html("");
// 		post_lbs5_json_data(jsonObject, submit_url, oncomplete, jsondata, form_id);
// 	}
// }

// function post_lbs5_json_data(jsonPostData={}, submit_url, oncomplete="", jsondata={}, form_id=""){
// 	$.ajax({
// 			type: "POST",
// 			dataType: "json",
// 			url: submit_url,
// 			data: JSON.stringify(jsonPostData), // formData,
// 			contentType: "application/json",
// 			processData: false,
// 			complete: function(response) {
// 				if($("#progressbar-upload").length){ $("#progressbar-upload").addClass("d-none"); }
// 				serv_res = JSON.parse(response.responseText);
// 				if(oncomplete!=""){
// 					window[oncomplete](serv_res, jsondata);
// 				}
// 				if(form_id!=""){
// 					$("#"+form_id).replaceWith(serv_res['message']);
// 				}
// 			},
// 			xhr: function() {
// 					var xhr = new window.XMLHttpRequest();
// 					xhr.upload.addEventListener("progress", function(evt) {
// 							if (evt.lengthComputable && $("#progressbar-upload").length 
// 									&& $("#progressbar-upload-progress").length && $("#progressbar-upload-progress-per").length) {
// 								$("#progressbar-upload").removeClass("d-none");
// 									var percentComplete = Math.round(evt.loaded / evt.total * 100);
// 									$("#progressbar-upload-progress").css("width", percentComplete+"%");
// 									$("#progressbar-upload-progress-per").html(percentComplete+"%");
// 							}
// 					}, false);
	
// 					return xhr;
// 			},
// 	});
// }

function validator_lbs5_form(){
  var forms = document.getElementsByClassName('lbs5-needs-validation');
  var validation = Array.prototype.filter.call(forms, function(form) {
    form.addEventListener('submit', function validator_lbs5_form_fn(event) {
    	event.preventDefault();
      if (form.checkValidity() === false) {
        event.stopPropagation();
      }else{
    	  $("#"+event.target.id).hide();
			if($("#"+event.target.id).hasClass('lbs5-needs-validation-function-submit')){}else{
				 post_lbs5_form(event.target.id, event.target.action, event.target.dataset.oncomplete, event.target.dataset.jsondata);
			}
      }
      form.classList.add('was-validated'); 
    }, false);
  });
}
function create_lbs5_form(data){
	if(lbs5_vc(data['modal'])){
		if(lbs5_ec('#create_lbs5_form_modal')){ $('#create_lbs5_form_modal').remove(); }
		
		var modal_title='';
		if(lbs5_vc(data['title'])){ modal_title=lbs5_item(lbs5_vc(data['title'])); delete(data['title']);}
		
		var modal_div='';
		var data_xx={'tag': 'button', 'attr': {'type': 'button', 'class': 'btn-close', 'data-bs-dismiss': 'modal', 'aria-label': 'Close'}, 'html': '' }; modal_div=lbs5_item(data_xx);
		var data_xx={'tag': 'div', 'attr': {'class': 'modal-header py-3'}, 'html': modal_title+modal_div }; modal_div=lbs5_item(data_xx);
		var data_xx={'tag': 'div', 'attr': {'class': 'modal-body p-3', 'id': 'create_lbs5_form_modal_body'}, 'html': '' }; modal_div+=lbs5_item(data_xx);
		
		if(lbs5_vc(data["show-footer"])){
			var modal_footer='';		
			var data_xx={'tag': 'button', 'attr': {'class': 'btn btn-sm btn-secondary', 'type': 'button', 'data-bs-dismiss': 'modal'}, 'html': '<small>Close Window</small>' }; modal_footer=lbs5_item(data_xx);
			var data_xx={'tag': 'div', 'attr': {'class': 'modal-footer border-0 border-top'}, 'html': modal_footer }; modal_footer=lbs5_item(data_xx);
			modal_div+=modal_footer;
		}
		
		var data_xx={'tag': 'div', 'attr': {'class': 'modal-content '+lbs5_vc(data['modal-content-class'])}, 'html': modal_div }; modal_div=lbs5_item(data_xx);
		var data_xx={'tag': 'div', 'attr': {'class': 'modal-dialog '+lbs5_vc(data['modal-dialog-class'])}, 'html': modal_div }; modal_div=lbs5_item(data_xx);
		var data_xx={'tag': 'div', 'attr': {'class': 'modal', 'tabindex':'-1', 'id':'create_lbs5_form_modal'}, 'html': modal_div }; modal_div=lbs5_item(data_xx);
		$('body').append(modal_div);
		data['div-id']="create_lbs5_form_modal_body";
	} 
	if(lbs5_vc(data['div-id']) && lbs5_vc(data['form-id']) && lbs5_vc(data['form-attr']) && lbs5_vc(data['items'])){}else{ console.log('No form basic info'); return false;}
	if(lbs5_vc(data['form-attr']['action'])){}else{ console.log('No form action url'); return false;}
	var div_x='';
	if(lbs5_vc(data['type'])=="search"){ 
		data['form-attr']['onsubmit']="return false;";
		if(lbs5_vc(data['callback'])){
			data['form-attr']['data-callback']=data['callback'];
		}
	}else{
		if(lbs5_vc(data['form-attr']['class'])){ data['form-attr']['class']+=' lbs5-needs-validation '; }else{ data['form-attr']['class']=' lbs5-needs-validation '; }
		data['form-attr']['novalidate']=true; 
		data['form-attr']['id']='lbs5-needs-validation-'+data['form-id'];
	}
	if(lbs5_vc(data['title'])){ div_x+=lbs5_item(lbs5_vc(data['title'])); }
	if(lbs5_vc(data['sub-title'])){ div_x+=lbs5_item(lbs5_vc(data['sub-title'])); }
	$.each(data['items'], function(k, v){
		var div_xi='';
		if(lbs5_vc(v['items'])){
			$.each(v['items'], function(ki, vi){
				div_xi+=lbs5_item(vi);
			});
		}
		if(lbs5_vc(v['inner-attr'])){  var data_xx={'tag': 'div', 'attr': v['inner-attr'], 'html': div_xi }; div_xi=lbs5_item(data_xx); }
		if(lbs5_vc(v['outer-attr'])){  var data_xx={'tag': 'div', 'attr': v['outer-attr'], 'html': div_xi }; div_xi=lbs5_item(data_xx); }
		div_x+=div_xi;
	});
	if(lbs5_vc(data['type'])=="search"){
		 var data_xx={'tag': 'input', 'attr': { 'name': 'page', 'type': 'hidden', 'value': 1 }  }; div_x+=lbs5_item(data_xx); 
	}
	data['form-attr']['data-lbs5FormId']=data['form-id'];
	var data_xx={'tag': 'form', 'attr': data['form-attr'], 'html': div_x }; div_x=lbs5_item(data_xx);
	
	if(lbs5_vc(data['type'])=="search"){
		var data_xx={'tag': 'div', 'attr': { 'class': 'lbs5_search_form_outer col-12 p-3 pt-4 rounded border_radius_10px d-print-none mb-3 bg-white px-4', }, 'html': div_x }; div_x=lbs5_item(data_xx);
		var data_xx={'tag': 'div', 'attr': { 'class': 'lbs5_search_result_outer col-12 mb-3 bg-white px-4 rounded border_radius_10px', }, 'html': '' }; div_x+=lbs5_item(data_xx);
		
		var div_ri=''; if(lbs5_vc(data['back-btn'])){ div_ri+=lbs5_item(data['back-btn']); }
		var data_xx={'tag': 'div', 'attr': { 'class': 'lbs5_search_result_item_back_btn col-12 p-0 ', }, 'html': div_ri }; var div_ri=lbs5_item(data_xx);
		var data_xx={'tag': 'div', 'attr': { 'class': 'lbs5_search_result_item_inner col-12 p-0', }, 'html': '' }; div_ri+=lbs5_item(data_xx);
		var data_xx={'tag': 'div', 'attr': { 'class': 'lbs5_search_result_item_outer d-none col-12 p-0 mb-3 bg-white px-4 rounded border_radius_10px', }, 'html': div_ri }; div_x+=lbs5_item(data_xx);
		
		var data_xx={'tag': 'div', 'attr': { 'class': 'row', }, 'html': div_x }; div_x=lbs5_item(data_xx);
		var data_xx={'tag': 'div', 'attr': { 'class': 'container-fluid px-2 mx-0', 'data-Searchlbs5FormId': data['form-id'] }, 'html': div_x }; div_x=lbs5_item(data_xx);
	}
	if(lbs5_vc(data['html'])=="prepend"){
		$('#'+data['div-id']).prepend(div_x);
	}else if(lbs5_vc(data['html'])=="append"){
		$('#'+data['div-id']).append(div_x);
	}else{
		$('#'+data['div-id']).html(div_x);
	}
	lbs5_search(data['form-id'], 1);
	if(lbs5_vc(data['type'])=="search"){}else{ validator_lbs5_form(); }
	if(lbs5_vc(data['modal'])){
		var myModal = new bootstrap.Modal(document.getElementById('create_lbs5_form_modal'), {
		  keyboard: false
		});
		myModal.show();
	}
}
function lbs5_form_object(formid){
	var form_el=$('form[data-lbs5FormId="'+formid+'"]');
	return form_el.serializeObject();
}
function lbs5_search_item_back(formid){
	var outer_el=$("div").find('[data-Searchlbs5FormId="'+formid+'"]');
	var result_el=outer_el.find('.lbs5_search_result_outer');
	var form_el=outer_el.find('.lbs5_search_form_outer');
	var result_item_el=outer_el.find('.lbs5_search_result_item_outer');
	
	form_el.removeClass('d-none');
	result_el.removeClass('d-none');
	result_item_el.addClass('d-none');
	$('.hide_settings_menu_btn_class_all').removeClass('d-none');
}
function lbs5_search_item_load(formid, url){
	var outer_el=$("div").find('[data-Searchlbs5FormId="'+formid+'"]');
	var form_el=outer_el.find('.lbs5_search_form_outer');
	var result_el=outer_el.find('.lbs5_search_result_outer');
	var result_item_el=outer_el.find('.lbs5_search_result_item_outer');
	var result_item_inner_el=outer_el.find('.lbs5_search_result_item_inner').first();
	
	
	// result_item_inner_el.html('');
	form_el.addClass('d-none');
	result_el.addClass('d-none');
	result_item_el.removeClass('d-none');
	result_item_inner_el.load(url);
}
function lbs5_search(formid, page){
	var form_el=$('form[data-lbs5FormId="'+formid+'"]');	
	var page = Number(page);
	if(page>0){ }else{ 
		page = Number(form_el.find('input[name="page"]').val());
		if(page>0){ }else{ page=1;}
	}
	if(page>0){ 
		form_el.find('input[name="page"]').val(page); 
	}
	
	var result_url=form_el.attr('action')+'?'+form_el.serialize();
	var outer_el=$("div").find('[data-Searchlbs5FormId="'+formid+'"]');
	const result_el=outer_el.find('.lbs5_search_result_outer');
	var result_item_el=outer_el.find('.lbs5_search_result_item_outer');
	
	result_el.removeClass('d-none');
	result_item_el.addClass('d-none');

	if(lbs5_vc(form_el.data('callback'))){
		var formData = new FormData(form_el[0]);
		const jsonObject = post_lbs5_formDataToObject(formData);
		window[form_el.data('callback')](jsonObject, {formid: formid});
	}else{
		result_el.load(result_url);
	}
}
function lbs5_vc(temp){ var temp1=""; if(temp!==undefined && temp!=null){ if(temp!="" || temp=="0"){ temp1=temp; } } return temp1;	}
function lbs5_ec(temp){ if($(temp).length){ return true; } return false;	}
function lbs5_item(item){
	if(lbs5_vc(item['tag'])){ }else{ item['tag']='div';}
	if(item['tag']=='input' || item['tag']=='img'){ return '<'+item['tag']+' '+lbs5_attr(lbs5_vc(item['attr']))+'>'; }
	if(item['tag']!='select'){ return '<'+item['tag']+' '+lbs5_attr(lbs5_vc(item['attr']))+'>'+lbs5_vc(item['html'])+'</'+item['tag']+'>'; }
	return '<'+item['tag']+' '+lbs5_attr(lbs5_vc(item['attr']))+'>'+lbs5_item_options(lbs5_vc(item['option']))+'</'+item['tag']+'>';
}
function lbs5_attr(attr){
  var ret='';
  $.each(attr, function(key, value){
    if(typeof value === 'object' && value !== null){
      ret+=' '+key+'=\''+JSON.stringify(value)+'\' ';
    }else{
      ret+=' '+key+'="'+value+'" ';
    }
  });
  return ret;
}
function lbs5_item_options(options){
	var data_x='';
	if(lbs5_vc(options)){
		$.each(options, function(k, v){
			var sel=''; if(lbs5_vc(v['selected'])){ sel=' selected ';} 
			if(lbs5_vc(v['k'])){ 
				data_x+='<option value="'+lbs5_vc(v['k'])+'" '+sel+'>'+lbs5_vc(v['v'])+'</option>'; 
			}else{ 
				data_x='<option value="" '+sel+'>'+lbs5_vc(v['v'])+'</option>'+data_x; 
			}
		});
	}
	return data_x;
}
function lbs5_update_select(options, target){
	$(target).html(lbs5_item_options(options));
}
function lbs5_update_select_picker(options, target){
	$(target).html(lbs5_item_options(options));
	$(target).selectpicker('refresh');
}
function create_lbs5_form_url(submit_url){
	$.ajax({
	    type: "GET",
	    dataType: "json",
	    url: submit_url,
	    complete: function(response) {
	        serv_res = JSON.parse(response.responseText);
	        create_lbs5_form(serv_res);
	    }
	});
}


