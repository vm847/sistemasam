let accion = '';

$(document).ready(function () {
    if(!verificarSesion()){
        return false;
    }
    if(verificarRol()){
        cargarGrilla();
    }
});

// Evento para el botón "Buscar Usuario"
$('#btnBuscarUsuario').on('click', function() {
    cargarGrillaUsuarios();
    $('#modal-usuarios').modal('show');
});
// Evento para cuando el input de codUsuario pierde el foco
$('#codUsuario').on('focusout', function() {
    buscarUsuario($('#codUsuario').val());
});


function salir(){
    window.location.href = '../../menu.html';
}
function cerrarModal(){    
    $('#modal-abm').modal('hide');
}
function nuevo(){
    document.getElementById('formHabilitaciones').reset();
    habilitarCampos(true);
    $('#fechaCierre').prop('readonly', true);
    accion = 'nuevo';
    $('#titulo-modal').text('Nueva Habilitacion');
    $('#modal-abm').modal('show');
    $('#confirmar').text("Guardar");
}
function modificar(codigo){
    document.getElementById('formHabilitaciones').reset();
    habilitarCampos(true);
    $('#fechaCierre').prop('readonly', false);
    obtenerDatos(codigo);
    accion = 'modificar';
    $('#titulo-modal').text('Modificar Habilitacion');
    $('#confirmar').text("Actualizar");
    $('#modal-abm').modal('show');
}
function eliminar(codigo){
    habilitarCampos(false);
    $('#fechaCierre').prop('readonly', true);
    obtenerDatos(codigo);
    accion = 'eliminar';
    $("#titulo-modal").text("Eliminar Habilitacion");
    $("#confirmar").text('Eliminar');
    $('#modal-abm').modal('show');
}
function habilitarCampos(accion){
    $("#codUsuario").prop("readonly",!accion);
    $("#fechaApertura").prop("readonly",!accion);
    $("#fechaCierre").prop("readonly",!accion);
}
function guardarRegistro(event){
    event.preventDefault();    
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
    let codigo = await obtenerMaxCodigo('cajas','cod_caja');
    let codUsuario = $("#codUsuario").val();
    let usuario = $("#usuario").val();
    let apertura = $("#fechaApertura").val();

    if(!usuario){
        toastr.error("Debes seleccionar un usuario antes de guardar.", "Atención:");
        return;
    }

    try {
        $.ajax({
            type: 'POST',
            // url: 'php/Pacientes.php',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'guardar',
                "tabla": 'cajas',
                "campos": 
                    'cod_caja,'+
                    'cod_usuario_caja,'+
                    'fecha_apertura',
                "valores" : `${codigo}|;${codUsuario}|;${apertura}`
            }
        })
        .done(function (json) {
            var respuesta = json.operacion;
            if (respuesta === "true") {
                cargarGrilla();           
                $('#modal-abm').modal('hide'); 
                Swal.fire({
                    icon: 'success',
                    title: 'Guardado',
                    showConfirmButton: false,
                    timer: 1500
                });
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
function arqueoCaja(codigo){
    sessionStorage.codCaja = codigo;
    location.href = '../informes/arqueo_caja.html';
}
async function modificarRegistro() {
    let codigo = $("#codigo").val();
    let codUsuario = $("#codUsuario").val();
    let apertura = $("#fechaApertura").val();
    let cierre = $("#fechaCierre").val();

    // Validar que la fecha de apertura no sea mayor a la de cierre
    if (apertura && cierre) {
        if (new Date(apertura) > new Date(cierre)) {
            toastr.error("La fecha y hora de apertura no puede ser mayor que la de cierre.", "Atención:");
            return;
        }
    }
    
    try {
        $.ajax({
            type: 'POST',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'modificar',
                "tabla": 'cajas',
                "campos": 
                    'cod_usuario_caja,'+
                    'fecha_apertura,'+
                    'fecha_cierre',
                "valores": `${codUsuario}|;${apertura}|;${cierre}`,
                "condicion" : `cod_caja = ${codigo}`
            }
        })
        .done(function (json) {
            var respuesta = json.operacion;
            if (respuesta === "true") {
                cargarGrilla();           
                $('#modal-abm').modal('hide'); 
                Swal.fire({
                    icon: 'success',
                    title: 'Registro actualizado correctamente',
                    showConfirmButton: false,
                    timer: 1500
                });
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
                "tabla": 'cajas',
                "condicion": 'cod_caja = ' + $("#codigo").val()
            }
        })
        .done(function(json) {
            if (json.operacion === "false") {
                toastr.error("Este registro esta en uso en otras tablas, no se puede borrar!...", "Atención:");
                console.log("Error!. Depurando, respuesta del servidor: \n\n" + json.mensaje);
            }else{
                cargarGrilla();           
                $('#modal-abm').modal('hide'); 
                Swal.fire({
                    icon: 'success',
                    title: 'Caja eliminada correctamente',
                    showConfirmButton: false,
                    timer: 1500
                });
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
                "tabla": 'cajas ca JOIN usuarios us ON ca.cod_usuario_caja = us.cod_usuario',
                "campos": 
                        'ca.cod_caja,'+
                        'ca.cod_usuario_caja,' +
                        'us.usuario,' +
                        'ca.fecha_apertura,' +
                        'ca.fecha_cierre',
                "condicion": "cod_caja = " + codigo
            }
        })
        .done(function(json) {
            if (json.operacion === "false") {
                toastr.error("No se pudo obtener los datos por un error, avise al Desarrollador del Sistema!...", "Atención:");
                console.log("Error!. Depurando, respuesta del servidor: \n\n" + json.mensaje);
            }else{
                $.each(json, function(i, obj){
                    $("#codigo").val(obj.cod_caja);
                    $("#codUsuario").val(obj.cod_usuario_caja);
                    $("#usuario").val(obj.usuario);
                    $("#fechaApertura").val(obj.fecha_apertura);
                    $("#fechaCierre").val(obj.fecha_cierre);
                });
            }
        })
        .fail(function (jqXHR, textStatus, errorThrown) {
            console.log("Error!. Depurando, respuesta del servidor: \n\n" + jqXHR.responseText);
            toastr.error("Hubo un error al comunicarse con el servidor...", "Atención:");
        });
}
var dataTableHabilitaciones; // Variable global para el DataTable
var dataTableUsuarios; // Variable global para el DataTable
function cargarGrilla() {
    // Verifica si el DataTable ya está inicializado
    if ($.fn.dataTable.isDataTable('#habilitaciones-grid')) {
        dataTableHabilitaciones.destroy();
    }
    dataTableHabilitaciones = $('#habilitaciones-grid').DataTable({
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
                title: 'LISTA DE HABILITACIONES DE CAJA',
                filename: 'habilitaciones_de_caja - ' + moment().format('DD-MM-YYYY HH-mm-ss'),
                orientation: 'landscape',
                pageSize: 'A4',
                exportOptions: {
                    columns: [0, 1, 2, 3]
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
                title: 'LISTA DE HABILITACIONES DE CAJA',
                titleAttr: 'Imprimir',
                exportOptions: {
                    columns: [0, 1, 2, 3]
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
                "tabla": 'cajas ca JOIN usuarios us ON ca.cod_usuario_caja = us.cod_usuario',
                "condicion": '',
                "campos": 
                    'ca.cod_caja,'+
                    'ca.cod_usuario_caja,' +
                    'us.usuario,' +
                    'ca.fecha_apertura,' +
                    'ca.fecha_cierre'
            }
        },
        responsive: true,
        columnDefs: [
            {
                targets: 0,
                data: "cod_caja",
                responsivePriority: 1
            },
            {
                targets: 1,
                data: null,
                responsivePriority: 1,
                render: function (data, type, row) {  
                    return `${row.cod_usuario_caja} - ${row.usuario}`;
                }
            },
            {
                targets: 2,
                data: null,
                responsivePriority: 1,
                render: function (data, type, row) {
                    return formatearFechaHoraDeyyyy_a_dd_mm_yyyy(row.fecha_apertura);
                }
            },
            {
                targets: 3,
                data: null,
                responsivePriority: 1,
                render: function (data, type, row) {
                    return formatearFechaHoraDeyyyy_a_dd_mm_yyyy(row.fecha_cierre);
                }
            },
            {
                targets: 4,
                data: null,
                orderable: false,
                className: "text-center",
                responsivePriority: 1,
                width: "10%",
                render: function (data, type, row) {
                    return `
                        <button type="button" class="btn btn-sm btn-info" data-toggle="tooltip" title="Arqueo de Caja" onclick="arqueoCaja('${row.cod_caja}')">
                            <i class="bi bi-cash-coin"></i>
                        </button>
                        <button type="button" class="btn btn-sm btn-primary" data-toggle="tooltip" title="Modificar Registro" onclick="modificar('${row.cod_caja}')">
                            <i class="bi bi-pencil-square"></i>
                        </button>
                        <button type="button" class="btn btn-sm btn-danger" data-toggle="tooltip" title="Eliminar Registro" onclick="eliminar('${row.cod_caja}')">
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

    $('[data-toggle="tooltip"]').tooltip({
        container: 'body',
        placement: "top",
        html: true
    });
}
function cargarGrillaUsuarios() {
    if ($.fn.dataTable.isDataTable('#tabla-usuarios')) {
        dataTableUsuarios.destroy();
    }
    dataTableUsuarios = $('#tabla-usuarios').DataTable({
        pageLength: 10, 
        dom: 'frtip',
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
                    'ci_usuario',
                "condicion": ' rol_usuario = "CAJERO" OR rol_usuario = "ADMINISTRADOR"'
            }
        },
        responsive: true, // Habilita la responsividad (adaptación a diferentes tamaños de pantalla)
        columnDefs: [
            { 
                targets: 0, 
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
                data: null,
                render: function (data, type, row) {
                    return `
                        <button type="button" class="btn btn-sm btn-danger" data-toggle="tooltip" title="Seleccionar Registro" onclick="buscarUsuario('${row.cod_usuario}'); $('#modal-usuarios').modal('hide');">
                            <i class="bi bi-check-circle"></i>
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

async function buscarUsuario(codigo) {
    let usuario = await obtenerRegistro2('usuarios', 'cod_usuario, usuario', 'cod_usuario =' + codigo + ' AND (rol_usuario = "CAJERO" OR rol_usuario = "ADMINISTRADOR")');
    if(usuario.length > 0){
        $('#codUsuario').val(usuario[0].cod_usuario);
        $('#usuario').val(usuario[0].usuario);
    }else{
        $('#codUsuario').val('');
        $('#usuario').val('');
        toastr.error("Usuario no encontrado.", "Atención:");
    }
}





/**
 * Función para personalizar el documento PDF generado por DataTables.
 * @param {object} doc El objeto de documento PDF de pdfMake.
 */
function personalizarDataTable(doc) {
    doc.pageMargins = [ 20, 80, 20, 20 ];

    // 3. Ancho de las columnas
    if (doc.content && doc.content.length > 1 && doc.content[1].table) {
        doc.content[1].table.widths = ['10%', '50%', '20%', '20%'];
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





