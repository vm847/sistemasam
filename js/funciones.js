
$(document).ready(function () {
    if(verificarSesion()){
        verificarRol();
        verificarPesatañas();
    }
});

toastr.options = {
    "closeButton": true,
    "positionClass": "toast-bottom-full-width",
    "preventDuplicates": true,
    "onclick": null,
    "showDuration": "300",
    "hideDuration": "1000",
    "timeOut": "10000",
    "extendedTimeOut": "1000",
    "showEasing": "swing",
    "hideEasing": "linear",
    "showMethod": "show",
    "hideMethod": "fadeOut"
};

const verificarPesatañas = async ( ) => {
    if(!sessionStorage.usuarionombre){
        sessionStorage.usuariologueado = '';
        verificarSesion();
        return false;
    }
    
    let rol = await obtenerRol(sessionStorage.usuarionombre);
    switch (rol) {
        case 'ADMINISTRADOR':
            ocultarPorID('fichasMedico');
            break;
        case 'SECRETARIO':
            ocultarPorID('usuarios');
            ocultarPorID('fichasMedico');
            ocultarPorID('usuariosDiv');
            break;
        case 'CAJERO':
            ocultarPorID('informes');
            ocultarPorID('mantenimientos');
            ocultarPorID('agendamientos');
            ocultarPorID('fichasUsuario');
            ocultarPorID('fichasMedico');
            ocultarPorID('compras');
            ocultarPorID('comprasDiv');
            ocultarPorID('mtoProductos');
            ocultarPorID('mtoProductosDiv');
            ocultarPorID('habilitacionCaja');
            ocultarPorID('ventasDiv');
            break;
        case 'STOCK':
            ocultarPorID('agendamientos');
            ocultarPorID('informes');
            ocultarPorID('mtoProductosDiv');
            ocultarPorID('habilitacionCaja');
            ocultarPorID('fichasMedico');
            ocultarPorID('fichasUsuario');
            ocultarPorID('usuarios');
            ocultarPorID('usuariosDiv');
            ocultarPorID('pacientes');
            ocultarPorID('pacientesDiv');
            ocultarPorID('medicos');
            ocultarPorID('medicosDiv');
            ocultarPorID('especialidades');
            ocultarPorID('especialidadesDiv');
            ocultarPorID('ventas');
            ocultarPorID('comprasDiv');
            break;
        case 'RECEPCIONISTA':
            ocultarPorID('informes');
            ocultarPorID('operaciones');
            ocultarPorID('pacientesDiv');
            ocultarPorID('usuarios');
            ocultarPorID('usuariosDiv');
            ocultarPorID('medicos');
            ocultarPorID('medicosDiv');
            ocultarPorID('especialidades');
            ocultarPorID('especialidadesDiv');
            ocultarPorID('proveedores');
            ocultarPorID('proveedoresDiv');
            ocultarPorID('productos');
            ocultarPorID('laboratorios');
            ocultarPorID('laboratoriosDiv');
            ocultarPorID('estudios');
            ocultarPorID('estudiosDiv');
            ocultarPorID('medicacion');
            ocultarPorID('medicacionDiv');
            ocultarPorID('proInternoDiv');
            ocultarPorID('fichasMedico');
            break;
        case 'MEDICO':
            ocultarPorID('informes');
            ocultarPorID('fichasUsuario');
            ocultarPorID('mantenimientos');
            ocultarPorID('operaciones');
            ocultarPorID('agendamientos');
            ocultarPorID('agendamientosDiv');
            ocultarPorID('proInterno');
            ocultarPorID('proInternoDiv');
            
            break;
    
        default:
            break;
    }
}

function obtenerRol(usuario) {
    return new Promise((resolve, reject) => {
        $.ajax({
            type: 'POST',
            url: "servicios/BaseDatos.php",
            data: {
                "concepto": 'obtener',
                "tabla": 'usuarios',
                "campos": 'rol_usuario',
                "condicion": "usuario = '" + usuario + "'"
            }
        })
        .done(function(json) {
            $.each(json, function(i, obj){
                resolve(obj.rol_usuario);
            })
        })
        .fail(function(jqXHR, textStatus, errorThrown) {
            console.log("Verificar obtension de rol Error. Respuesta del servidor: \n\n" + jqXHR.responseText);
            toastr.error("Hubo un error al comunicarse con el servidor...", "Atención:");
            reject(false);
        });
    });
}

function ocultarPorID(id){
    $('#'+id).remove();
}

function timer(time,update,complete) {
    var start = new Date().getTime();
    var interval = setInterval(function() {
        var now = time-(new Date().getTime()-start);
        if( now <= 0) {
            clearInterval(interval);
            complete();
        }
        else update(Math.floor(now/1000));
    },100); // the smaller this number, the more accurate the timer will be
}
function cerrarSesion() {
    sessionStorage.clear();
    location.href = "index.html";
}
function siguienteCampo(actual, siguiente, preventDefault) {
    $(actual).keydown(function (event) {
        if (event.which === 13) {
            if (preventDefault) {
                event.preventDefault();
            }
            $(siguiente).focus();
            $(siguiente).select();
        }
    });
}
function obtenerRegistro2(tabla, campos, condicion) {
    return new Promise((resolve, reject) => {
        $.ajax({
            type: 'POST',
            url: 'servicios/BaseDatos.php',
            data: {
                "concepto": 'obtener2',
                "tabla": tabla,
                "campos": campos,
                "condicion": condicion
            }
        })
        .done(function(json) {
            resolve(json);
        })
        .fail(function(jqXHR, textStatus, errorThrown) {
            console.log("Error!. Depurando, respuesta del servidor: \n\n" + jqXHR.responseText);
            reject(false);
        });
    });
}
$('#editar_usuario').on('click', function () {
    console.log('editar usuario');
    editarUsuario();
});


function editarUsuario(){
    limpiarCampos();
    $('#usuarioEditar').val(sessionStorage.usuarionombre);
    $('#modalEditarUsuario').modal('show');
}

const guardarUsuario = async ( ) => {
    let usuarioEditar = $('#usuarioEditar').val();
    let contActual = $('#contActual').val();
    let contNueva = $('#contNueva').val();
    let contNuevaRepetir = $('#contNuevaRepetir').val();

    if(!usuarioEditar){
        toastr.error('El nombre de usuario no puede estar vacio', 'Información');
        return $('#usuarioEditar').focus();
    }
    if(!contActual){
        toastr.error('Ingrese la contraseña actual', 'Información');
        return $('#contActual').focus();
    }
    if(contNueva){
        if(!contNuevaRepetir){
            toastr.error('Debes confirmar la nueva contraseña', 'Informacion');
            $('#contNuevaRepetir').focus();
            return false;
        }
    }
    if(contNuevaRepetir){
        if(!contNueva){
            toastr.error('Ingresa la nueva contraseña', 'Informacion');
            $('#contNueva').focus();
            return false;
        }
    }
    if(contNueva){
            if(!validarContrasena(contNueva)){
                toastr.error('Contraseña insegura, debe tener 2 mayusculas, 2 minusculas, 2 numero y 2 caracteres especiales', 'Informacion');
                $('#contNuevaRepetir').focus();
            return false;
        }
    }

    let codUsuario = await obtenerCodUsuario(sessionStorage.usuarionombre);
    
    if(!contActual){
        try {
            $.ajax({
                type: 'POST',
                url: "servicios/BaseDatos.php",
                data: {
                    "concepto": 'modificarUsuarioContra',
                    "cod_usuario": codUsuario,
                    "usuario": usuarioEditar,
                    "contraseña": ''
                }
            })
            .done(function (json) {
                var respuesta = json.operacion;
                if (respuesta === "true") {         
                    $('#modalEditarUsuario').modal('hide'); 
                    sessionStorage.usuarionombre = usuarioEditar;
                    document.getElementById('usuario_logeado').textContent = usuarioEditar;
                    toastr["success"]("Usuario Actualizado");
                } else {
                    toastr.error("No se pudo modificar por un error, avise al Desarrollador del Sistema!...", "Atención:");
                    console.log("Error!. Depurando, respuesta del servidor: \n\n" + json.mensaje);
                }
            })
            .fail(function (jqXHR, textStatus, errorThrown) {
                console.log("Error!. Depurando, respuesta del servidor: \n\n" + jqXHR.responseText);
                toastr["error"]("Hubo un error al comunicarse con el servidor...", "Atención:")
            })
        }catch (error) {
            console.error('Error al comunicarse con el servidor :', error);
            toastr["error"]("Hubo un error inesperado.", "Atención:");
        }
        return false;
    }

    if(contNueva !== contNuevaRepetir){
        toastr.error('Las contraseñas no coinciden', 'Informacion');
        $('#contNuevaRepetir').focus();
        return false;
    }

    if(!await validarContraseña(codUsuario)){
        toastr.error('La contraseña actual es incorrecta', 'Atención');
        $('#contActual').focus();
        return false;
    }


    if(contActual){
        try {
            $.ajax({
                type: 'POST',
                url: "servicios/BaseDatos.php",
                data: {
                    "concepto": 'modificarUsuarioContra',
                    "cod_usuario": codUsuario,
                    "usuario": usuarioEditar,
                    "contraseña" : contNueva
                }
            })
            .done(function (json) {
                var respuesta = json.operacion;
                if (respuesta === "true") {         
                    $('#modalEditarUsuario').modal('hide'); 
                    sessionStorage.usuarionombre = usuarioEditar;
                    document.getElementById('usuario_logeado').textContent = usuarioEditar;
                    toastr["success"]("Usuario Actualizado");
                } else {
                    toastr.error("No se pudo modificar por un error, avise al Desarrollador del Sistema!...", "Atención:");
                    console.log("Error!. Depurando, respuesta del servidor: \n\n" + json.mensaje);
                }
            })
            .fail(function (jqXHR, textStatus, errorThrown) {
                console.log("Error!. Depurando, respuesta del servidor: \n\n" + jqXHR.responseText);
                toastr["error"]("Hubo un error al comunicarse con el servidor...", "Atención:")
            })
        }catch (error) {
            console.error('Error al comunicarse con el servidor :', error);
            toastr["error"]("Hubo un error inesperado.", "Atención:");
        }
        return false;
    }

    

}

function obtenerCodUsuario(usuario) {
    return new Promise((resolve, reject) => {
        $.ajax({
            type: 'POST',
            url: "servicios/BaseDatos.php",
            data: {
                "concepto": 'obtener',
                "tabla": 'usuarios',
                "campos": 'cod_usuario',
                "condicion": "usuario = '" + usuario + "'"
            }
        })
        .done(function(json) {
            $.each(json, function(i, obj){
                resolve(obj.cod_usuario);
            })
        })
        .fail(function(jqXHR, textStatus, errorThrown) {
            console.log("Verificar obtension de rol Error. Respuesta del servidor: \n\n" + jqXHR.responseText);
            toastr.error("Hubo un error al comunicarse con el servidor...", "Atención:");
            reject(false);
        });
    });
}

const validarContraseña = async (codigo) => {
    let contasena = $('#contActual').val();
    let usuario = sessionStorage.usuarionombre;
    return new Promise((resolve, reject) => {
        $.ajax({
            type: 'POST',
            url: 'servicios/validarAcceso.php',
            data: {
                "loginname": usuario,
                "password": contasena
            },
            success: function (json) {
                if (json.operacion==="true") {
                    resolve(true);
                }else{
                    resolve(false);
                }
            },
            error: (function (jqXHR, textStatus, errorThrown) {
                console.log("Error!. Depurando, respuesta del servidor: \n\n" + jqXHR.responseText);
                toastr["error"]("Hubo un error al comunicarse con el servidor...", "Atención:")
                resolve(false);
            }),
            complete: function (objeto, exito, error) {}
        });
    });
}

function limpiarCampos(){
    $('#usuarioEditar').val('');
    $('#contActual').val('');
    $('#contNueva').val('');
    $('#contNuevaRepetir').val('');
}

function validarContrasena(cadena) {
  /**
   * Valida si una cadena cumple con los siguientes criterios:
   * - Mínimo 8 caracteres.
   * - Al menos 2 letras mayúsculas.
   * - Al menos 2 letras minúsculas.
   * - Al menos 2 números.
   * - Al menos 2 caracteres especiales (no alfanuméricos).
   *
   * @param {string} cadena La cadena a validar.
   * @returns {boolean} True si la cadena cumple con todos los criterios, False en caso contrario.
   */

  if (cadena.length < 8) {
    return false;
  }

  if ((cadena.match(/[A-Z]/g) || []).length < 2) {
    return false;
  }

  if ((cadena.match(/[a-z]/g) || []).length < 2) {
    return false;
  }

  if ((cadena.match(/[0-9]/g) || []).length < 2) {
    return false;
  }

  if ((cadena.match(/[^a-zA-Z0-9]/g) || []).length < 2) {
    return false;
  }

  return true;
}

/**
 * Función para realizar un backup de la base de datos.
 * Realiza una petición AJAX al backend para generar y descargar el backup.
 */
function realizarBackup() {
    $.ajax({
        type: 'POST',
        url: 'servicios/Backup.php',
        data: {
            ruta: '../Backups/'
        },
        beforeSend: function() {
            toastr.info('Generando backup, por favor espere...', 'Información');
        },
        success: function(respuesta) {
            if (respuesta && respuesta.exito && respuesta.ruta) {
                toastr.success('Backup generado correctamente.', 'Éxito');
                // Forzar la descarga del archivo de backup
                window.location.href = respuesta.ruta;
            } else if (respuesta && respuesta.mensaje) {
                toastr.error(respuesta.mensaje, 'Error');
            } else {
                toastr.error('No se pudo generar el backup.', 'Error');
            }
        },
        error: function(jqXHR, textStatus, errorThrown) {
            toastr.error('Error al comunicarse con el servidor: ' + errorThrown, 'Error');
        }
    });
}

