let tabla = "Especialidad";
let tablas = "Especialidades"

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
    var codigo = await obtenerMaxCodigo('especialidades','cod_especialidad');
    var nombre = $("#nombre").val().toUpperCase();

    if(await verificarDuplicidad('especialidades','nom_especialidad',nombre,'cod_especialidad',codigo)){
        toastr.error("Ya exista la especialidad " + nombre, "Atención:");
        $('#nombre').focus();
        return false;
    }

    try {
        $.ajax({
            type: 'POST',
            // url: 'php/Pacientes.php',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'guardar',
                "tabla": 'especialidades',
                "campos": 
                    'cod_especialidad,'+
                    'nom_especialidad',
                "valores" : `${codigo}|;${nombre}`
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
        console.error('Error al crear el registro:', error);
        toastr["error"]("Hubo un error inesperado.", "Atención:");
    }  
}
async function modificarRegistro() {
    var codigo = $("#codigo").val();
    var nombre = $("#nombre").val().toUpperCase();
    
    if(await verificarDuplicidad('especialidades','nom_especialidad',nombre,'cod_especialidad',codigo)){
        toastr.error("Ya exista la especialidad " + nombre, "Atención:");
        $('#nombre').focus();
        return false;
    }
    try {
        $.ajax({
            type: 'POST',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'modificar',
                "tabla": 'especialidades',
                "campos": 'nom_especialidad',
                "valores": `${nombre}`,
                "condicion" : `cod_especialidad = ${codigo}`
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
                "tabla": 'especialidades',
                "condicion": 'cod_especialidad = ' + $("#codigo").val()
            }
        })
        .done(function(json) {
            if (json.operacion === "false") {
                toastr.error("Este registro esta en uso en otras tablas, no se puede borrar!...", "Atención:");
                console.log("Error!. Depurando, respuesta del servidor: \n\n" + json.mensaje);
            }else{
                cargarGrilla();           
                $('#modal-abm').modal('hide'); 
                toastr["success"](tabla + " Eliminada");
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
                "tabla": 'especialidades',
                "campos": 
                        'cod_especialidad,'+
                        'nom_especialidad',
                "condicion": "cod_especialidad = " + codigo
            }
        })
        .done(function(json) {
            if (json.operacion === "false") {
                toastr.error("No se pudo obtener los datos por un error, avise al Desarrollador del Sistema!...", "Atención:");
                console.log("Error!. Depurando, respuesta del servidor: \n\n" + json.mensaje);
            }else{
                $.each(json, function(i, obj){
                    $("#codigo").val(obj.cod_especialidad);
                    $("#nombre").val(obj.nom_especialidad);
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
    if (!$.fn.dataTable.isDataTable('#especialidades-grid')) {

        dataTable = $('#especialidades-grid').DataTable({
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
                    title: 'LISTA DE ESPECIALIDADES',
                    filename: 'especialidades - ' + moment().format('DD-MM-YYYY HH-mm-ss'),
                    orientation: 'landscape',
                    pageSize: 'A4',
                    exportOptions: {
                        columns: [0, 1]
                    },
                    customize: function (doc) {
                        personalizarDataTable(doc);
                    },
                    titleAttr: 'Exportar a PDF',
                    className: 'btn btn-danger'
                },
                {
                    extend: 'print',
                    text: '<i class="bi bi-printer-fill"></i> Imprimir',
                    title: 'LISTA DE ESPECIALIDADES',
                    titleAttr: 'Imprimir',
                    exportOptions: {
                        columns: [0, 1]
                    },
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
                    "tabla": 'especialidades',
                    "condicion": '',
                    "campos": 
                        'cod_especialidad,'+
                        'nom_especialidad'
                }
            },
            responsive: true,
            columnDefs: [
                {
                    targets: 0,
                    data: "cod_especialidad",
                    responsivePriority: 1
                },
                {
                    targets: 1,
                    data: "nom_especialidad",
                    responsivePriority: 1
                },
                {
                    targets: 2,
                    data: null,
                    orderable: false,
                    className: "text-center",
                    responsivePriority: 1,
                    width: "10%",
                    render: function (data, type, row) {
                        return `
                            <button type="button" class="btn btn-sm btn-primary" data-toggle="tooltip" title="Modificar Registro" onclick="modificar('${row.cod_especialidad}')">
                                <i class="bi bi-pencil-square"></i>
                            </button>
                            <button type="button" class="btn btn-sm btn-danger" data-toggle="tooltip" title="Eliminar Registro" onclick="eliminar('${row.cod_especialidad}')">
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
        doc.content[1].table.widths = ['20%', '80%'];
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





