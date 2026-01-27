let tabla = "Proveedor";
let tablas = "Proveedores"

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
    $("#nombre").prop("readonly",!accion);
    $("#ruc").prop("readonly",!accion);
    $("#correo").prop("readonly",!accion);
    $("#telefono").prop("readonly",!accion);
    $("#direccion").prop("readonly",!accion);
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
    var codigo = await obtenerMaxCodigo('proveedores','cod_proveedor');
    var nombre = $("#nombre").val().toUpperCase();
    var ruc = $("#ruc").val();
    var correo = $("#correo").val().toUpperCase();
    var telefono = $("#telefono").val().toUpperCase();
    var direccion = $("#direccion").val().toUpperCase();

    if(await verificarDuplicidad('proveedores','nombre_proveedor',nombre,'cod_proveedor',codigo)){
        toastr.error("Ya exite un proveedor con el mismo nombre", "Atención:");
        $('#nombre').focus();
        return false;
    }
    if(await verificarDuplicidad('proveedores','ruc_proveedor',ruc,'cod_proveedor',codigo)){
        toastr.error("Ya exite un proveedor con el mismo numero de RUC", "Atención:");
        $('#ruc').focus();
        return false;
    }

    try {
        $.ajax({
            type: 'POST',
            // url: 'php/Pacientes.php',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'guardar',
                "tabla": 'proveedores',
                "campos": 
                    'cod_proveedor,'+
                    'nombre_proveedor,'+
                    'ruc_proveedor,'+
                    'correo_proveedor,'+
                    'telefono_proveedor,'+
                    'direccion_proveedor',
                "valores" : `${codigo}|;${nombre}|;${ruc}|;${correo}|;${telefono}|;${direccion}`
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
    }catch (error) {
        console.error('Error al crear el registro:', error);
        toastr["error"]("Hubo un error inesperado.", "Atención:");
    }  
}
async function modificarRegistro() {
    var codigo = $("#codigo").val();
    var nombre = $("#nombre").val().toUpperCase();
    var ruc = $("#ruc").val();
    var correo = $("#correo").val().toUpperCase();
    var telefono = $("#telefono").val().toUpperCase();
    var direccion = $("#direccion").val().toUpperCase();
    
    if(await verificarDuplicidad('proveedores','nombre_proveedor',nombre,'cod_proveedor',codigo)){
        toastr.error("Ya exite un proveedor con el mismo nombre", "Atención:");
        $('#nombre').focus();
        return false;
    }
    if(await verificarDuplicidad('proveedores','ruc_proveedor',ruc,'cod_proveedor',codigo)){
        toastr.error("Ya exite un proveedor con el mismo numero de RUC", "Atención:");
        $('#ruc').focus();
        return false;
    }

    try {
        $.ajax({
            type: 'POST',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'modificar',
                "tabla": 'proveedores',
                "campos": 
                    'nombre_proveedor,'+
                    'ruc_proveedor,'+
                    'correo_proveedor,'+
                    'telefono_proveedor,'+
                    'direccion_proveedor',
                "valores" : `${nombre}|;${ruc}|;${correo}|;${telefono}|;${direccion}`,
                "condicion": `cod_proveedor = ${codigo}`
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
                "tabla": 'proveedores',
                "condicion": 'cod_proveedor = ' + $("#codigo").val()
            }
        })
        .done(function(json) {
            if (json.operacion === "false") {
                toastr.error("Este registro esta en uso en otras tablas, no se puede borrar!...", "Atención:");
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
    $.ajax({
            type: 'POST',
            // url: 'php/Pacientes.php',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'obtener',
                "tabla": 'proveedores',
                "campos": 
                    'cod_proveedor,'+
                    'nombre_proveedor,'+
                    'ruc_proveedor,'+
                    'correo_proveedor,'+
                    'telefono_proveedor,'+
                    'direccion_proveedor',
                "condicion": "cod_proveedor = " + codigo
            }
        })
        .done(function(json) {
            if (json.operacion === "false") {
                toastr.error("No se pudo obtener los datos por un error, avise al Desarrollador del Sistema!...", "Atención:");
                console.log("Error!. Depurando, respuesta del servidor: \n\n" + json.mensaje);
            }else{
                $.each(json, function(i, obj){
                    $("#codigo").val(obj.cod_proveedor);
                    $("#nombre").val(obj.nombre_proveedor);
                    $("#ruc").val(obj.ruc_proveedor);
                    $("#correo").val(obj.correo_proveedor);
                    $("#telefono").val(obj.telefono_proveedor);
                    $("#direccion").val(obj.direccion_proveedor);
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
    if (!$.fn.dataTable.isDataTable('#proveedor-grid')) {

        dataTable = $('#proveedor-grid').DataTable({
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
                    text: '<i class="bi bi-file-earmark-pdf-fill"></i> PDF',
                    className: 'btn btn-danger',
                    title: 'LISTA DE PROVEEDORES', 
                    filename: 'proveedores - ' + moment().format('DD-MM-YYYY HH-mm-ss'), 
                    orientation: 'landscape', 
                    pageSize: 'A4', 
                    exportOptions: {
                        columns: [0, 1, 2, 3, 4, 5]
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
                    "tabla": 'proveedores',
                    "condicion": '',
                    "campos": 
                        'cod_proveedor,'+
                        'nombre_proveedor,'+
                        'ruc_proveedor,'+
                        'correo_proveedor,'+
                        'telefono_proveedor,'+
                        'direccion_proveedor'
                }
            },
            responsive: true,
            columnDefs: [
                {
                    targets: 0,
                    data: "cod_proveedor",
                    visible: false,
                    responsivePriority: 1
                },
                {
                    targets: 1,
                    data: "nombre_proveedor",
                    responsivePriority: 1
                },
                {
                    targets: 2,
                    data: "ruc_proveedor",
                    responsivePriority: 2
                },
                {
                    targets: 3,
                    data: "correo_proveedor",
                    responsivePriority: 2
                },
                {
                    targets: 4,
                    data: "telefono_proveedor",
                    responsivePriority: 2
                },
                {
                    targets: 5,
                    data: "direccion_proveedor",
                    responsivePriority: 2
                },
                {
                    targets: 6,
                    data: null,
                    orderable: false,
                    className: "text-center",
                    responsivePriority: 1,
                    width: "10%",
                    render: function (data, type, row) {
                        // Botones de acción en una sola celda
                        return `
                            <button type="button" class="btn btn-sm btn-primary" data-toggle="tooltip" title="Modificar Registro" onclick="modificar('${row.cod_proveedor}')">
                                <i class="bi bi-pencil-square"></i>
                            </button>
                            <button type="button" class="btn btn-sm btn-danger" data-toggle="tooltip" title="Eliminar Registro" onclick="eliminar('${row.cod_proveedor}')">
                                <i class="bi bi-trash"></i>
                            </button>
                        `;
                    }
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
        doc.content[1].table.widths = ['5%', '20%', '10%', '25%', '10%', '30%'];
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





