const inputs = document.querySelectorAll(".input");

// Cuando el documento esté listo, enfoca el campo de usuario
$(document).ready(function() {
    $("#loginname").focus();
});


function validarAcceso() {
	event.preventDefault();
	if($("#loginname").val()===""){
		toastr.warning("El campo Usuario no puede estar vacio.");
		$("#loginname").focus();
	}else if($("#password").val()===""){
	   toastr.warning("El campo Contraseña no puede estar vacio.");
		$("#password").focus();
	}else{
		validarAccesoUsuario();
	}
}
const validarAccesoUsuario = async () => {
	var datosFormulario = $("#formAcceso").serialize();
	$.ajax({
		type: 'POST',
		url: 'servicios/validarAcceso.php',
		data: datosFormulario,
		dataType: 'json',
		success: function (json) {
			if (json.operacion==="true") {
				Swal.fire({
					icon: 'success',
					title: '¡Bienvenido!',
					text: 'Acceso concedido correctamente.',
					timer: 2000,
					timerProgressBar: true,
					showConfirmButton: false
				}).then(() => {
					sessionStorage.usuariologueado = "1";
					sessionStorage.usuarionombre = $("#loginname").val();
					location.href = "menu.html";
				});
			}else{
				Swal.fire({
					icon: 'error',
					title: 'Atención:',
					text: 'Credencial Inválida.'
				});
				console.log("Información!. Credenciales no válidos: \n\n" + datosFormulario);
			}
		},
		error: (function (jqXHR, textStatus, errorThrown) {
			console.log("Error!. Depurando, respuesta del servidor: \n\n" + jqXHR.responseText);
			toastr["error"]("Hubo un error al comunicarse con el servidor...", "Atención:")
		}),
		complete: function (objeto, exito, error) {}
	});
}


function addcl(){
	let parent = this.parentNode.parentNode;
	parent.classList.add("focus");
}

function remcl(){
	let parent = this.parentNode.parentNode;
	if(this.value == ""){
		parent.classList.remove("focus");
	}
}

inputs.forEach(input => {
	input.addEventListener("focus", addcl);
	input.addEventListener("blur", remcl);
});
