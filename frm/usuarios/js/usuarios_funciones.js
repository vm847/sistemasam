let tabla = "Usuario";
let tablas = "Usuarios"


$(document).ready(function () {
    if(!verificarSesion()){
        return false;
    }
    if(verificarRol()){
        cargarGrilla();
    }
});






function salir(){
    window.location.href = '../../menu.html';
}
function cerrarModal(){    
    $('#modal-abm').modal('hide');
}

function nuevo(){
    document.getElementById('form' + tablas).reset();
    habilitarCampos(true);
    sessionStorage.setItem('accion', JSON.stringify('nuevo'));
    $('#titulo-modal').text('Nuevo ' + tabla);
    $('#modal-abm').modal('show');
    $('#confirmar').text("Guardar");
}
function modificar(codigo){
    document.getElementById('form' + tablas).reset();
    habilitarCampos(true);
    obtenerDatos(codigo);
    sessionStorage.setItem('accion', JSON.stringify('modificar'));
    $('#titulo-modal').text('Modificar ' + tabla);
    $('#confirmar').text("Actualizar");
    $('#modal-abm').modal('show');
}
function eliminar(codigo){
    habilitarCampos(false);
    obtenerDatos(codigo);
    sessionStorage.setItem('accion', JSON.stringify('eliminar'));
    $("#titulo-modal").text("Eliminar " + tabla);
    $("#confirmar").text('Eliminar');
    $('#modal-abm').modal('show');
}
function habilitarCampos(accion){
    $("#nombre").prop("autofocus",!accion);
    $("#apellido").prop("readonly",!accion);
    $("#ci").prop("readonly",!accion);
    $("#fechaN").prop("readonly",!accion);
    $("#sexo").prop("disabled",!accion);
    $("#telefono").prop("readonly",!accion);
    $("#direccion").prop("readonly",!accion);
    $("#razon").prop("readonly",!accion);
    $("#ruc").prop("readonly",!accion);
    $("#comentario").prop("readonly",!accion);
}
function guardarRegistro(event){
    event.preventDefault();    
    var accion = JSON.parse(sessionStorage.getItem('accion'));
    console.log(accion);
    if(accion === 'nuevo'){//Nuevo registro
        crearRegistro();
    }else{
        if(accion === 'modificar'){//modificar registro
            console.log('modificar');
            modificarRegistro();
        }else{//eliminar registro
            $("#eliminarmodal").modal("show");
            $("#cancel").focus();
        }
    }
}


async function crearRegistro(event){    
    var codigo = await obtenerMaxCodigo('usuarios','cod_usuario');
    var nombre = $("#nombre").val().toUpperCase();
    var ci = $("#ci").val().replace(/\./g, '');
    var telefono = $("#telefono").val().toUpperCase();
    var correo = $("#correo").val().toUpperCase();
    var usuario = $("#usuario").val();
    var rol = $("#rol").val();
    var contrasena = $("#contrasena").val();
    var repetir = $("#repetir").val();

    const numCi = await verificarDuplicidad('usuarios','ci_usuario', ci, 'cod_usuario',codigo);
    const nomUsuario = await verificarDuplicidad('usuarios','usuario', usuario, 'cod_usuario',codigo);



    if(!contrasena){
        toastr.error("Debes ingresar la contraseña!...", "Atención:");
        $('#contrasena').focus();
        return false;
    }
    if(contrasena !== repetir){
        toastr.error("Las contraseñas no coinciden!...", "Atención:");
        $('#contrasena').focus();
        return false;
    }
    if(contrasena){
        if(!validarContrasena(contrasena)){
            toastr.error("Debe ser de 8 digitos, 2 Mayusculas, 2 Minusculas, 2 Numeros y 2 caracteres especiales", "Atención:");
            $('#contrasena').focus();
            return false;
        }
    }
    if(numCi){                
        toastr["error"]("Ya existe un usuario con el mismo numero de CI", "Atención:");
        $("#ci").focus();
        return false;
    }
    if(nomUsuario){
        toastr["error"]("Ya existe un usuario con el mismo nombre de usuario ", "Atención:");
        $("#usuario").focus();
        return false;
    }

    if(rol == 'MEDICO'){
       let medico = await obtenerRegistro2('medicos', 'cod_medico', 'ci_medico =' + ci);
       if(medico.length == 0){
            return toastr.error('No se encuentra un medico con ese numero de CI', 'Atención');
       }
    }   

    try {
        $.ajax({
            type: 'POST',
            // url: 'php/Pacientes.php',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'guardarUsuario',
                "cod_usuario": codigo,
                "nombre_usuario": nombre,
                "ci_usuario": ci,
                "telefono_usuario": telefono,
                "correo_usuario": correo,
                "usuario": usuario,
                "rol_usuario": rol,
                "contraseña": contrasena
            }
        })
        .done(function (json) {
            var respuesta = json.operacion;
            if (respuesta === "true") {
                cargarGrilla();           
                $('#modal-abm').modal('hide'); 
                toastr["success"](tabla + " Guardado");
            } else {
                toastr.error("No se pudo crear por un error, avise al Desarrollador del Sistema!...", "Atención:");
                console.log("Error!. Depurando, respuesta del servidor: \n\n" + json.mensaje);
            }
        })
        .fail(function (jqXHR) {
            console.log("Error!. Depurando, respuesta del servidor: \n\n" + jqXHR.responseText);
            toastr["error"]("Hubo un error al comunicarse con el servidor...", "Atención:");
        })
        .always(function () {
        })
    }catch (error) {
        console.error('Error al verificar duplicidad:', error);
        toastr["error"]("Hubo un error inesperado.", "Atención:");
    }  

    
}
async function modificarRegistro() {
    var codigo = $("#codigo").val();
    var nombre = $("#nombre").val().toUpperCase();
    var ci = $("#ci").val().replace(/\./g, '');
    var telefono = $("#telefono").val().toUpperCase();
    var correo = $("#correo").val().toUpperCase();
    var usuario = $("#usuario").val();
    var rol = $("#rol").val();
    var contrasena = $("#contrasena").val();
    var repetir = $("#repetir").val();
    
    
    const numCi = await verificarDuplicidad('usuarios','ci_usuario', ci, 'cod_usuario',codigo);
    const nomUsuario = await verificarDuplicidad('usuarios','usuario', usuario, 'cod_usuario',codigo);

    if(contrasena){
        if(contrasena != repetir){
            toastr.error("Las contraseñas no coinciden!...", "Atención:");
            $('#contrasena').focus();
            return false;
        }
        if(!validarContrasena(contrasena)){
            toastr.error("Debe ser de 8 digitos, 2 Mayusculas, 2 Minusculas, 2 Numeros y dos caracteres especiales", "Atención:");
            $('#contrasena').focus();
            return false;
        }
    }
    if(codigo == 1 && rol != 'ADMINISTRADOR'){
        toastr["error"]("Este usuario no se puede cambiar su rol", "Atención:");
        $("#usuario").focus();
        return false;
    }
    if(numCi){                
        toastr["error"]("Ya existe un usuario con el mismo numero de CI", "Atención:");
        $("#ci").focus();
        return false;
    }
    if(nomUsuario){
        toastr["error"]("Ya existe un usuario con el mismo nombre de usuario ", "Atención:");
        $("#usuario").focus();
        return false;
    }
    if(rol == 'MEDICO'){
        let medico = await obtenerRegistro2('medicos', 'cod_medico', 'ci_medico =' + ci);
        if(medico.length == 0){
             return toastr.error('No se encuentra un medico con ese numero de CI', 'Atención');
        }
     }  

    try {
        $.ajax({
            type: 'POST',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'modificarUsuario',
                "cod_usuario": codigo,
                "nombre_usuario": nombre,
                "ci_usuario": ci,
                "telefono_usuario": telefono,
                "correo_usuario": correo,
                "usuario": usuario,
                "rol_usuario": rol,
                "contraseña": contrasena
            }
        })
        .done(function (json) {
            var respuesta = json.operacion;
            if (respuesta === "true") {
                cargarGrilla();           
                $('#modal-abm').modal('hide'); 
                toastr["success"](tabla + " Actualizado");
            } else {
                toastr.error("No se pudo modificar por un error, avise al Desarrollador del Sistema!...", "Atención:");
                console.log("Error!. Depurando, respuesta del servidor: \n\n" + json.mensaje);
            }
        })
        .fail(function (jqXHR, textStatus, errorThrown) {
            console.log("Error!. Depurando, respuesta del servidor: \n\n" + jqXHR.responseText);
            toastr["error"]("Hubo un error al comunicarse con el servidor...", "Atención:")
        })
        .always(function () {
        });
    }catch (error) {
        console.error('Error al verificar duplicidad:', error);
        toastr["error"]("Hubo un error inesperado.", "Atención:");
    } 
}
function eliminarRegistro() {
    var codigo = $("#codigo").val();
    $.ajax({
            type: 'POST',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'eliminar',
                "tabla": 'usuarios',
                "condicion": 'cod_usuario = ' + codigo
            }
    })
    .done(function(json) {
        if (json.operacion === "false") {
            toastr.error("No se pudo eliminar por un error, avise al Desarrollador del Sistema!...", "Atención:");
            console.log("Error!. Depurando, respuesta del servidor: \n\n" + json.mensaje);
        }else{
            cargarGrilla();           
            $('#modal-abm').modal('hide'); 
            toastr["success"](tabla + " Eliminado");
        }
    })
    .fail(function (jqXHR, textStatus, errorThrown) {
        console.log("Error!. Depurando, respuesta del servidor: \n\n" + jqXHR.responseText);
        toastr.error("Hubo un error al comunicarse con el servidor...", "Atención:");
    });
}





function obtenerDatos(codigo) {
    $('#formUsuarios')[0].reset();
    $.ajax({
            type: 'POST',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'obtener',
                "tabla": 'usuarios',
                "campos": 
                    'cod_usuario,'+
                    'nombre_usuario,'+
                    'ci_usuario,'+
                    'telefono_usuario,'+
                    'correo_usuario,'+
                    'usuario,'+
                    'rol_usuario',
                "condicion": "cod_usuario = " + codigo
            }
        })
        .done(function(json) {
            if (json.operacion === "false") {
                toastr.error("No se pudo obtener los datos por un error, avise al Desarrollador del Sistema!...", "Atención:");
                console.log("Error!. Depurando, respuesta del servidor: \n\n" + json.mensaje);
            }else{
                $.each(json, function(i, obj){
                    $("#codigo").val(obj.cod_usuario);
                    $("#nombre").val(obj.nombre_usuario);
                    $("#ci").val(formatoNumero(obj.ci_usuario));
                    $("#correo").val(obj.correo_usuario);
                    $("#telefono").val(obj.telefono_usuario);
                    $("#usuario").val(obj.usuario);
                    var combo = document.getElementById('rol');
                    for (var i = 0; i < combo.options.length; i++) {
                        if (combo.options[i].text == obj.rol_usuario) {
                            combo.selectedIndex = i; // Seleccionar la opción
                            break; // Salir del bucle
                        }
                    }
                });
            }
        })
        .fail(function (jqXHR, textStatus, errorThrown) {
            console.log("Error!. Depurando, respuesta del servidor: \n\n" + jqXHR.responseText);
            toastr.error("Hubo un error al comunicarse con el servidor...", "Atención:");
        });
}

var dataTable; 


function cargarGrilla() {
    if ($.fn.dataTable.isDataTable('#tabla-usuarios')) {
        dataTable.destroy();
    }
    dataTable = $('#tabla-usuarios').DataTable({
        pageLength: 10, 
        dom: 'Bfrtip', 
        buttons: [
            {
                extend: 'excelHtml5',
                text: '<i class="bi bi-file-earmark-excel-fill"></i> Excel',
                titleAttr: 'Exportar a Excel',
                className: 'btn btn-success'
            },
            {
                extend: 'pdfHtml5',
                text: '<i class="bi bi-file-earmark-pdf-fill"></i> PDF',
                titleAttr: 'Exportar a PDF',
                className: 'btn btn-danger',
                title: 'LISTA DE USUARIOS',
                filename: 'usuarios - ' + moment().format('DD-MM-YYYY HH-mm-ss'),
                orientation: 'landscape',
                pageSize: 'A4',
                exportOptions: {
                    columns: [0, 1, 3, 4, 5, 6]
                },
                customize: function (doc) {
                    personalizarDataTable(doc);
                }
            },
            {
                extend: 'print',
                text: '<i class="bi bi-printer-fill"></i> Imprimir',
                titleAttr: 'Imprimir',
                className: 'btn btn-primary'
            },
            {
                extend: 'colvis',
                text: '<i class="bi bi-eye-fill"></i> Columnas',
                titleAttr: 'Mostrar/Ocultar Columnas',
                className: 'btn btn-info'
            }
        ],
        "language": {
            url: "../../js/datatables_es.json" 
        },
        "processing": true, 
        "serverSide": true, 
        "ajax": {
            url: "../../servicios/BaseDatos.php", 
            type: "post",  
            data: {
                "concepto": 'cargarGrilla3', 
                "tabla": 'usuarios', 
                "campos":
                    'cod_usuario,' +
                    'usuario,' +
                    'rol_usuario,' +
                    'nombre_usuario,' +
                    'ci_usuario,' +
                    'telefono_usuario,' +
                    'correo_usuario',
                "condicion": '' 
            }
        },
        responsive: true, // Habilita la responsividad (adaptación a diferentes tamaños de pantalla)
        columnDefs: [
            { 
                targets: 0, 
                visible: false, 
                responsivePriority: 1,
                data: "cod_usuario"
            },
            { 
                targets: 1, 
                responsivePriority: 1,
                data: "usuario"
            },
            { 
                targets: 2, 
                responsivePriority: 1,
                data: "rol_usuario"
            },
            { 
                targets: 3, 
                responsivePriority: 1,
                data: "nombre_usuario"
            },
            { 
                targets: 4, 
                responsivePriority: 3,
                data: "ci_usuario"
            },
            { 
                targets: 5, 
                responsivePriority: 3,
                data: "telefono_usuario"
            },
            { 
                targets: 6, 
                responsivePriority: 3,
                data: "correo_usuario"
            },
            {
                targets: 7,
                data: null,
                render: function (data, type, row) {
                    return `
                        <button type="button" class="btn btn-sm btn-primary" data-toggle="tooltip" title="Modificar Registro" onclick="modificar('${row.cod_usuario}')">
                            <i class="bi bi-pencil-square"></i>
                        </button>
                        <button type="button" class="btn btn-sm btn-danger" data-toggle="tooltip" title="Eliminar Registro" onclick="eliminar('${row.cod_usuario}')">
                            <i class="bi bi-trash"></i>
                        </button>
                    `;
                },
                width: "10%",
                orderable: false,
                className: "text-center",
                responsivePriority: 1
            }
        ]
    });
}

/**
 * Función para personalizar el documento PDF generado por DataTables.
 * @param {object} doc El objeto de documento PDF de pdfMake.
 */
function personalizarDataTable(doc) {
    doc.pageMargins = [ 50, 80, 20, 20 ]; 

    if (doc.content && doc.content.length > 1 && doc.content[1].table) {
        doc.content[1].table.widths = ['5%', '20%', '20%', '10%', '15%', '30%'];
    }

    var pageWidth = 800;
    var pageHeight = 570;

    doc.content.splice(0, 0, {
        image: fondo(),
        width: pageWidth,
        height: pageHeight,
        absolutePosition: { x: 0, y: 0 },
        margin: [-20, 20, 0, 0],
    });

    var pageMargins = doc.pageMargins || [50, 80, 20, 20]; // Valor predeterminado

    doc['footer'] = (function (page, pages) {
        return {
            columns: [
                { alignment: 'left', text: ['Creado el: ' + moment().format('DD/MM/YYYY HH:mm:ss')] + ' Por : ' + sessionStorage.usuarionombre },
                {
                    alignment: 'right',
                    text: ['pagina ', { text: page.toString() }, ' de ', { text: pages.toString() }]
                }
            ],
            margin: [pageMargins[0], 0]
        }
    });
}











