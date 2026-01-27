let tabla = "Paciente";
let tablas = "Pacientes"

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
    if(accion === 'nuevo'){//Nuevo registro
        crearRegistro();
    }else{
        if(accion === 'modificar'){//modificar registro
            modificarRegistro();
        }else{//eliminar registro
            $("#eliminarmodal").modal("show");
        }
    }
}


async function crearRegistro(event){    
    var codigo = await obtenerMaxCodigo('pacientes','cod_paciente');
    var nombre = $("#nombre").val().toUpperCase();
    var apellido = $("#apellido").val().toUpperCase();
    var ci = $("#ci").val();
    var fechaN = $("#fechaN").val();
    var sexo = $("#sexo").val().toUpperCase();
    var telefono = $("#telefono").val().toUpperCase();
    var direccion = $("#direccion").val().toUpperCase();
    var razon = $("#razon").val().toUpperCase();
    var ruc = $("#ruc").val();
    var comentario = $("#comentario").val().toUpperCase();

    if(ci){
        if(await verificarDuplicidad('pacientes','ci_paciente',ci,'cod_paciente',codigo)){
            toastr.error("Ya existe un paciente con el mismo numero de CI", "Atención:");
            $('#ci').focus();
            return false;
        }
    }
    if(razon && !ruc){
        toastr["info"]("Debes ingresar el ruc", "informacion");
        $('#ruc').focus();
        return false;
    }
    if(ruc && !razon){
        toastr["info"]("Debes ingresar la razon social", "informacion");
        $('#razon').focus();
        return false;
    }
    if(ruc){ 
        let rsocial = await obtenerRegistro('pacientes', 'razon_paciente', 'ruc_paciente = "' + ruc + '"');
        if(rsocial){
            if(razon != rsocial){
                toastr["info"]("La razon social es incorrecta", "informacion");
                $('#razon').focus();
                return false;
            }
        }
    }

    try {
        $.ajax({
            type: 'POST',
            // url: 'php/Pacientes.php',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'guardar',
                "tabla": 'pacientes',
                "campos": 
                    'cod_paciente,'+
                    'nombre_paciente,'+
                    'apellido_paciente,'+
                    'ci_paciente,'+
                    'fecha_nacimiento_paciente,'+
                    'sexo_paciente,'+
                    'telefono_paciente,'+
                    'direccion_paciente,'+
                    'razon_paciente,'+
                    'ruc_paciente,'+
                    'comentario',
                "valores" : codigo + '|;' +
                nombre + '|;'+
                apellido + '|;'+
                ci + '|;'+
                fechaN + '|;'+
                sexo + '|;'+
                telefono + '|;'+
                direccion + '|;'+
                razon + '|;'+
                ruc + '|;'+
                comentario
            }
        })
        .done(function (json) {
            var respuesta = json.operacion;
            if (respuesta === "true") {
                cargarGrilla();           
                $('#modal-abm').modal('hide'); 
                toastr["success"]("Paciente Guardado");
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
        console.error('Error al crear el registro:', error);
        toastr["error"]("Hubo un error inesperado.", "Atención:");
    }  
}
async function modificarRegistro() {
    var codigo = $("#codigo").val();
    var nombre = $("#nombre").val().toUpperCase();
    var apellido = $("#apellido").val().toUpperCase();
    var ci = $("#ci").val().toUpperCase();
    var fechaN = $("#fechaN").val();
    var sexo = $("#sexo").val().toUpperCase();
    var telefono = $("#telefono").val().toUpperCase();
    var direccion = $("#direccion").val().toUpperCase();
    var razon = $("#razon").val().toUpperCase();
    var ruc = $("#ruc").val();
    var comentario = $("#comentario").val().toUpperCase();
    
    if(ci){
        if(await verificarDuplicidad('pacientes','ci_paciente',ci,'cod_paciente',codigo)){
            toastr["error"]("Ya existe un paciente con el mismo numero de CI", "Atención:");
            $('#ci').focus();
            return false;
        }
    }
    if(razon && !ruc){
        toastr["info"]("Debes ingresar el ruc", "informacion");
        $('#ruc').focus();
        return false;
    }
    if(ruc && !razon){
        toastr["info"]("Debes ingresar la razon social", "informacion");
        $('#razon').focus();
        return false;
    }
    if(ruc){ 
        if(await verificarDuplicidad('pacientes','ruc_paciente', ruc, 'cod_paciente', codigo)){
            let rsocial = await obtenerRegistro('pacientes', 'razon_paciente', 'ruc_paciente = "' + ruc + '" AND cod_paciente != ' + codigo);
            if(rsocial){
                if(razon != rsocial){
                    toastr["info"]("El ruc o la razon social es incorrecta", "informacion");
                    $('#razon').focus();
                    return false;
                }
            }
        }else{
            if(await verificarDuplicidad('pacientes','razon_paciente', razon,'cod_paciente', codigo)){ 
                let rpaciente = await obtenerRegistro('pacientes', 'ruc_paciente', 'razon_paciente = "' + razon + '" AND cod_paciente != ' + codigo);
                if(rpaciente){
                    if(ruc != rpaciente){
                        toastr["info"]("El ruc o la razon social es incorrecta", "informacion");
                        $('#ruc').focus();
                        return false;
                    }
                }
            }
        }
    }

    try {
        $.ajax({
            type: 'POST',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'modificar',
                "tabla": 'pacientes',
                "campos": 
                    'nombre_paciente,'+
                    'apellido_paciente,'+
                    'ci_paciente,'+
                    'fecha_nacimiento_paciente,'+
                    'sexo_paciente,'+
                    'telefono_paciente,'+
                    'direccion_paciente,'+
                    'razon_paciente,'+
                    'ruc_paciente,'+
                    'comentario',
                "valores": 
                nombre + "|;" +
                apellido + "|;" +
                ci + "|;" +
                fechaN + "|;" +
                sexo + "|;" +
                telefono + "|;" +
                direccion + "|;" +
                razon + "|;" +
                ruc + "|;" +
                comentario,
                "condicion": 'cod_paciente = ' + codigo
            }
        })
        .done(function (json) {
            var respuesta = json.operacion;
            if (respuesta === "true") {
                cargarGrilla();           
                $('#modal-abm').modal('hide'); 
                toastr["success"]("Paciente Actualizado");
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
        console.error('Error al modificar el registro:', error);
        toastr["error"]("Hubo un error inesperado.", "Atención:");
    }  
}
function eliminarRegistro() {
    $.ajax({
            type: 'POST',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'eliminar',
                "tabla": 'pacientes',
                "condicion": 'cod_paciente = ' + $("#codigo").val()
            }
        })
        .done(function(json) {
            if (json.operacion === "false") {
                toastr.error("Este registro esta en uso en otras tablas, no se puede borrar!...", "Atención:");
                console.log("Error!. Depurando, respuesta del servidor: \n\n" + json.mensaje);
            }else{
                cargarGrilla();           
                $('#modal-abm').modal('hide'); 
                toastr["success"]("Paciente Eliminado");
            }
        })
        .fail(function (jqXHR, textStatus, errorThrown) {
            console.log("Error!. Depurando, respuesta del servidor: \n\n" + jqXHR.responseText);
            toastr.error("Hubo un error al comunicarse con el servidor...", "Atención:");
        });
}



function obtenerDatos(codigo) {
    $.ajax({
            type: 'POST',
            // url: 'php/Pacientes.php',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'obtener',
                "tabla": 'pacientes',
                "campos": 
                        'cod_paciente,'+
                        'nombre_paciente,'+
                        'apellido_paciente,'+
                        'ci_paciente,'+
                        'fecha_nacimiento_paciente,'+
                        'sexo_paciente,'+
                        'telefono_paciente,'+
                        'direccion_paciente,'+
                        'razon_paciente,'+
                        'ruc_paciente,'+
                        'comentario',
                "condicion": "cod_paciente = " + codigo
            }
        })
        .done(function(json) {
            if (json.operacion === "false") {
                toastr.error("No se pudo obtener los datos por un error, avise al Desarrollador del Sistema!...", "Atención:");
                console.log("Error!. Depurando, respuesta del servidor: \n\n" + json.mensaje);
            }else{
                $.each(json, function(i, obj){
                    $("#codigo").val(obj.cod_paciente);
                    $("#nombre").val(obj.nombre_paciente);
                    $("#apellido").val(obj.apellido_paciente);
                    $("#ci").val(obj.ci_paciente);
                    $("#fechaN").val(obj.fecha_nacimiento_paciente);
                    var combo = document.getElementById('sexo');
                    for (var i = 0; i < combo.options.length; i++) {
                        if (combo.options[i].text == obj.sexo_paciente) {
                            combo.selectedIndex = i; // Seleccionar la opción
                            break; // Salir del bucle
                        }
                    }
                    $("#direccion").val(obj.direccion_paciente);
                    $("#celular").val(obj.telefono_paciente);
                    $("#razon").val(obj.razon_paciente);
                    $("#ruc").val(obj.ruc_paciente);
                    $("#comentario").val(obj.comentario);
                });
            }
        })
        .fail(function (jqXHR, textStatus, errorThrown) {
            console.log("Error!. Depurando, respuesta del servidor: \n\n" + jqXHR.responseText);
            toastr.error("Hubo un error al comunicarse con el servidor...", "Atención:");
        });
}
var dataTable; // Variable global para el DataTable
function cargarGrilla() {
    // Verifica si el DataTable ya está inicializado
    if (!$.fn.dataTable.isDataTable('#paciente-grid')) {

        dataTable = $('#paciente-grid').DataTable({
            pageLength: 10, // Cantidad de registros que se va a ver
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
                    title: 'LISTA DE PACIENTES',
                    className: 'btn btn-danger',
                    text: '<i class="bi bi-file-earmark-pdf-fill"></i> PDF', 
                    filename: 'pacientes - ' + moment().format('DD-MM-YYYY HH-mm-ss'), 
                    orientation: 'landscape', 
                    pageSize: 'A4', 
                    exportOptions: {
                        columns: [0, 1, 2, 3, 4, 5, 6, 8, 9]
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
                "url": "../../js/datatables_es.json"
            },
            "processing": true,
            "serverSide": true,
            "ajax": {
                url: "../../servicios/BaseDatos.php",
                type: "post",  // method  , by default get
                data: {
                    "concepto": 'cargarGrilla3',
                    "tabla": 'pacientes',
                    "condicion": '',
                    "campos": 
                        'cod_paciente,'+
                        'nombre_paciente,'+
                        'apellido_paciente,'+
                        'ci_paciente,'+
                        'fecha_nacimiento_paciente,'+
                        'sexo_paciente,'+
                        'telefono_paciente,'+
                        'direccion_paciente,'+
                        'razon_paciente,'+
                        'ruc_paciente,'+
                        'comentario'
                }
            },
            responsive: true,
            columnDefs: [
                {
                    targets: 0,
                    visible: false,
                    responsivePriority: 1,
                    data: "cod_paciente"
                },
                {
                    targets: 1,
                    responsivePriority: 1,
                    data: "nombre_paciente"
                },
                {
                    targets: 2,
                    responsivePriority: 2,
                    data: "apellido_paciente"
                },
                {
                    targets: 3,
                    responsivePriority: 2,
                    data: "ci_paciente"
                },
                {
                    targets: 4,
                    responsivePriority: 2,
                    data: "fecha_nacimiento_paciente"
                },
                {
                    targets: 5,
                    responsivePriority: 2,
                    data: "sexo_paciente"
                },
                {
                    targets: 6,
                    responsivePriority: 2,
                    data: "telefono_paciente"
                },
                {
                    targets: 7,
                    responsivePriority: 3,
                    data: "direccion_paciente"
                },
                {
                    targets: 8,
                    responsivePriority: 3,
                    data: "razon_paciente"
                },
                {
                    targets: 9,
                    responsivePriority: 3,
                    data: "ruc_paciente"
                },
                {
                    targets: 10,
                    responsivePriority: 3,
                    data: "comentario"
                },
                {
                    targets: 11,
                    data: null,
                    render: function (data, type, row) {
                        return `
                            <button type="button" class="btn btn-sm btn-primary" data-toggle="tooltip" title="Modificar Registro" onclick="modificar('${row.cod_paciente}')">
                                <i class="bi bi-pencil-square"></i>
                            </button>
                            <button type="button" class="btn btn-sm btn-danger" data-toggle="tooltip" title="Eliminar Registro" onclick="eliminar('${row.cod_paciente}')">
                                <i class="bi bi-trash"></i>
                            </button>
                        `;
                    },
                    width: "10%",
                    orderable: false,
                    className: "text-center",
                    responsivePriority: 1
                }
            ],
            "fnDrawCallback": function (oSettings) {
                // Forzar los tooltips de bootstrap
                $('[data-toggle="tooltip"]').tooltip({
                    container: 'body',
                    html: true,
                    animation: true,
                    placement: "top"
                });
            }
        });
    } else {
        // Si ya está inicializado, simplemente actualiza los datos
        dataTable.ajax.reload(null, false); // false para no resetear la paginación
    }

    $('[data-toggle="tooltip"]').tooltip({
        container: 'body',
        placement: "top",
        html: true
    });
}
/**
 * Función para personalizar el documento PDF generado por DataTables.
 * @param {object} doc El objeto de documento PDF de pdfMake.
 */
function personalizarDataTable(doc) {
    doc.pageMargins = [ 20, 80, 20, 20 ];

    // 3. Ancho de las columnas
    if (doc.content && doc.content.length > 1 && doc.content[1].table) {
        doc.content[1].table.widths = ['5%', '15%', '16%', '7%', '7%', '10%', '10%', '20%', '10%'];
    }

    // Dimensiones fijas de A4 (vertical) en puntos
    var pageWidth = 800;
    var pageHeight = 570;

    // Insertar la imagen de fondo
    doc.content.splice(0, 0, {
        image: fondo(),
        width: pageWidth,
        height: pageHeight,
        absolutePosition: { x: 0, y: 0 },
        margin: [-20, 20, 0, 0],
    });

    // 5. Pie de página
    doc['footer'] = (function (page, pages) {
        return {
            columns: [
                { alignment: 'left', text: ['Creado el: ' + moment().format('DD/MM/YYYY HH:mm:ss')] + ' Por : ' + sessionStorage.usuarionombre },
                {
                    alignment: 'right',
                    text: ['pagina ', { text: page.toString() }, ' de ', { text: pages.toString() }]
                }
            ],
            margin: [20, 0]
        }
    });
}





