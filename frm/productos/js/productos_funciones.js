let tabla = "Producto";
let tablas = "Productos"

$(document).ready(function () {
    if(!verificarSesion()){
        return false;
    }
    if(verificarRol()){
        cargarGrilla();
    }
});







$(document).keydown(function(event) {
    // // Verifica si la tecla presionada es F1
    // if (event.key === 'Enter') {
    //     sePresionoEnter();
    // }
    if (event.key === 'F1') {
        event.preventDefault(); // Previene la acción predeterminada (ayuda del navegador)
        let elementoConFoco = document.activeElement.id;
        if(elementoConFoco == 'codProveedor'){
            $('#modal-proveedores').modal('show');
            cargarGrillaProveedores();
        }

    }
});
$('#codProveedor').on('focusout', function () {
    buscarProveedor(`cod_proveedor = ${$('#codProveedor').val()}`);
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
    obtenerMaxCodigo('productos', 'cod_producto');
    sessionStorage.setItem('accion', JSON.stringify('nuevo'));
    $('#titulo-modal').text('Nuevo ' + tabla);
    cargarComboProveedores();
    $('#confirmar').text("Guardar");
    $('#modal-abm').modal('show');
}
function modificar(codigo){
    document.getElementById('form' + tablas).reset();
    habilitarCampos(true);
    cargarComboProveedores();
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
    $("#codBarras").prop("readonly",!accion);
    $("#descripcion").prop("readonly",!accion);
    $("#droga").prop("readonly",!accion);
    $("#vencimiento").prop("readonly",!accion);
    $("#precio").prop("readonly",!accion);
    $("#existencia").prop("readonly",!accion);
    $("#tipo").prop("disabled",!accion);
    $("#tipoIva").prop("disabled",!accion);
    $("#estado").prop("disabled",!accion);
    $("#codProveedor").prop("readonly",!accion);
    $("#btnBuscarProveedor").prop("disabled",!accion);
    $("#nombreProveedor").prop("readonly",!accion);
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
    var codigo = await obtenerMaxCodigo('productos','cod_producto');
    var codBarras = $("#codBarras").val();
    var descripcion = $("#descripcion").val().toUpperCase();
    var droga = $("#droga").val().toUpperCase();
    var precio = $("#precio").val().replace(/\./g, '');
    var tipo = $("#tipo").val().toUpperCase();
    var tipoIva = $("#tipoIva").val().toUpperCase();
    var proveedor = $("#codProveedor").val();
    var estado = $("#estado").val().toUpperCase();
    var comentario = $("#comentario").val().toUpperCase();


    if(await verificarDuplicidad('productos','codigo_barras_producto', codBarras,'cod_producto', codigo)){
        toastr.error("Ya existe un producto con el mismo codigo de barras", "Atención:");
        $('#codBarras').focus();
        return false;
    }
    if(await verificarDuplicidad('productos','descripcion_producto', descripcion,'cod_producto', codigo)){
        toastr.error("Ya existe un producto con la misma descripcion", "Atención:");
        $('#descripcion').focus();
        return false;
    }
    if(tipo == 'INDEFINIDO'){
        toastr.error("Debes seleccionar el tipo de producto", "Atención:");
        $('#tipo').focus();
        return false;
    }

    try {
        $.ajax({
            type: 'POST',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'guardar',
                "tabla": 'productos',
                "campos": 
                    'cod_producto,'+
                    'codigo_barras_producto,'+
                    'descripcion_producto,'+
                    'droga_producto,'+
                    'precio_unitario_producto,'+
                    'tipo_producto,'+
                    'tipo_iva_producto,'+
                    'proveedor_producto,'+
                    'estado_producto,'+
                    'comentario_producto',
                "valores": `${codigo}|;${codBarras}|;${descripcion}|;${droga}|;${precio}|;${tipo}|;${tipoIva}|;${proveedor}|;${estado}|;${comentario}`
            }
        })
        .done(function (json) {
            var respuesta = json.operacion;
            if (respuesta === "true") {
                cargarGrilla();           
                $('#modal-abm').modal('hide'); 
                toastr["success"]("Producto Guardado");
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
    var codBarras = $("#codBarras").val();
    var descripcion = $("#descripcion").val().toUpperCase();
    var droga = $("#droga").val().toUpperCase();
    var precio = $("#precio").val().replace(/\./g, '');
    var tipo = $("#tipo").val().toUpperCase();
    var tipoIva = $("#tipoIva").val().toUpperCase();
    var proveedor = $("#codProveedor").val();
    var estado = $("#estado").val().toUpperCase();
    var comentario = $("#comentario").val().toUpperCase();
    
    if(await verificarDuplicidad('productos','codigo_barras_producto', codBarras,'cod_producto', codigo) == true){
        toastr.error("Ya existe un producto con el mismo codigo de barras", "Atención:");
        $('#codBarras').focus();
        return false;
    }
    if(await verificarDuplicidad('productos','descripcion_producto', descripcion,'cod_producto', codigo) == true){
        toastr.error("Ya existe un producto con la misma descripcion", "Atención:");
        $('#descripcion').focus();
        return false;
    }

    try {
        $.ajax({
            type: 'POST',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'modificar',
                "tabla": 'productos',
                "campos": 
                    'codigo_barras_producto,'+
                    'descripcion_producto,'+
                    'droga_producto,'+
                    'precio_unitario_producto,'+
                    'tipo_producto,'+
                    'tipo_iva_producto,'+
                    'proveedor_producto,'+
                    'estado_producto,'+
                    'comentario_producto',
                "valores": `${codBarras}|;${descripcion}|;${droga}|;${precio}|;${tipo}|;${tipoIva}|;${proveedor}|;${estado}|;${comentario}`,
                "condicion": 'cod_producto = ' + codigo
            }
        })
        .done(function (json) {
            var respuesta = json.operacion;
            if (respuesta === "true") {
                cargarGrilla();           
                $('#modal-abm').modal('hide'); 
                toastr["success"]("Producto Actualizado");
            } else {
                toastr.error("No se pudo modificar por un error, avise al Desarrollador del Sistema!...", "Atención:");
                console.log("Error!. Depurando, respuesta del servidor: \n\n" + json.mensaje);
            }
        })
        .fail(function (jqXHR, textStatus, errorThrown) {
            console.log("Error!. Depurando, respuesta del servidor: \n\n" + jqXHR.responseText);
            toastr.error("Hubo un error al comunicarse con el servidor...", "Atención:")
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
                "tabla": 'productos',
                "condicion": 'cod_producto = ' + $("#codigo").val()
            }
        })
        .done(function(json) {
            if (json.operacion === "false") {
                toastr.error("No se pudo eliminar por un error, avise al Desarrollador del Sistema!...", "Atención:");
                console.log("Error!. Depurando, respuesta del servidor: \n\n" + json.mensaje);
            }else{
                cargarGrilla();           
                $('#modal-abm').modal('hide'); 
                toastr["success"]("Producto Eliminado");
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
        url: "../../servicios/BaseDatos.php",
        data: {
            "concepto": 'obtener',
            "tabla": 'productos',
            "campos": 'cod_producto,codigo_barras_producto,descripcion_producto,droga_producto,fecha_vencimiento_producto,precio_unitario_producto,' +
            'existencia_producto,tipo_producto,tipo_iva_producto,proveedor_producto,estado_producto,comentario_producto',
            "condicion": 'cod_producto = ' + codigo 
        }
    })
    .done(function(json) {
        if (json.operacion === "false") {
            toastr.error("No se pudo obtener los datos por un error, avise al Desarrollador del Sistema!...", "Atención:");
            console.log("Error!. Depurando, respuesta del servidor: \n\n" + json.mensaje);
        }else{
            $.each(json, function(i, obj){
                $('#codigo').val(obj.cod_producto);
                $('#codBarras').val(obj.codigo_barras_producto);
                $('#descripcion').val(obj.descripcion_producto);
                $('#droga').val(obj.droga_producto);
                $('#vencimiento').val(obj.fecha_vencimiento_producto);
                $('#precio').val(formatoNumero(obj.precio_unitario_producto));
                $('#codProveedor').val(obj.proveedor_producto);
                buscarProveedor(`cod_proveedor = ${obj.proveedor_producto}`);
                $('#comentario').val(obj.comentario_producto);

                var combo = document.getElementById('tipo');
                for (var i = 0; i < combo.options.length; i++) {
                    if (combo.options[i].text == obj.tipo_producto) {
                        combo.selectedIndex = i; // Seleccionar la opción
                        break; // Salir del bucle
                    }
                }
                var combo1 = document.getElementById('tipoIva');
                for (var i = 0; i < combo1.options.length; i++) {
                    if (combo1.options[i].text == obj.tipo_iva_producto) {
                        combo1.selectedIndex = i; // Seleccionar la opción
                        break; // Salir del bucle
                    }
                }
                var combo2 = document.getElementById('estado');
                for (var i = 0; i < combo2.options.length; i++) {
                    if (combo2.options[i].text == obj.estado_producto) {
                        combo2.selectedIndex = i; // Seleccionar la opción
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
var dataTable; // Variable global para el DataTable
function cargarGrilla() {
    // Verifica si el DataTable ya está inicializado
    if ($.fn.dataTable.isDataTable('#productos-grid')) {
        dataTable.destroy();
    }
    dataTable = $('#productos-grid').DataTable({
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
                title: 'LISTA DE PRODUCTOS',
                filename: 'productos - ' + moment().format('DD-MM-YYYY HH-mm-ss'),
                orientation: 'landscape',
                pageSize: 'A4',
                exportOptions: {
                    columns: [0, 2, 3, 4, 5, 6, 7, 8, 9, 10]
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
                title: 'LISTA DE PRODUCTOS',
                titleAttr: 'Imprimir',
                exportOptions: {
                    columns: [0, 2, 3, 4, 5, 6, 7, 8, 9, 10]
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
                "tabla": 'productos prod LEFT JOIN proveedores prov ON prod.proveedor_producto = prov.cod_proveedor',
                "condicion": '',
                "campos": 
                    'prod.cod_producto,'+
                    'prod.codigo_barras_producto,'+
                    'prod.descripcion_producto,'+
                    'prod.droga_producto,'+
                    'prod.fecha_vencimiento_producto,'+
                    'prod.precio_unitario_producto,'+
                    'prod.existencia_producto,'+
                    'prod.tipo_producto,'+
                    'prod.tipo_iva_producto,'+
                    'prod.proveedor_producto,'+
                    'prov.nombre_proveedor,'+
                    'prod.estado_producto,'+
                    'prod.comentario_producto'
            }
        },
        responsive: true,
        columnDefs: [
            { 
                targets: 0, 
                visible: false, 
                responsivePriority: 1, // Código (oculto)
                data: 'cod_producto'
            },
            { 
                targets: 1, 
                responsivePriority: 2, // Código de Barras
                data: 'codigo_barras_producto'
            },
            { 
                targets: 2, 
                responsivePriority: 1, // Descripción
                data: 'descripcion_producto'
            },
            { 
                targets: 3, 
                responsivePriority: 4, // Droga
                className: 'text-end',
                data: 'droga_producto'
            },
            { 
                targets: 4, 
                responsivePriority: 2, // Precio
                className: 'text-end',
                data: null,
                render: function(data, type, row){
                    return formatoNumero(row.precio_unitario_producto);
                }
            },
            { 
                targets: 5, 
                responsivePriority: 2, // Existencia
                className: "text-end",
                data: 'existencia_producto'
            },
            { 
                targets: 6, 
                responsivePriority: 4, // Tipo producto
                data: 'tipo_producto'
            },
            { 
                targets: 7, 
                responsivePriority: 4, // Iva
                data: 'tipo_iva_producto'
            },
            { 
                targets: 8, 
                responsivePriority: 4, // Proveedor
                data: 'nombre_proveedor'
            },
            { 
                targets: 9, 
                responsivePriority: 4, // Estado
                data: 'estado_producto'
            },
            { 
                targets: 10, 
                responsivePriority: 2, // Comentario
                data: 'comentario_producto'
            },
            { 
                targets: 11,
                "render": function (data, type, row) {
                    return `<button type="button" class="btn btn-sm btn-primary" data-toggle="tooltip" title="Modificar Registro" onclick="modificar('${row.cod_producto}')">
                                <i class="bi bi-pencil-square"></i>
                            </button>
                            <button type="button" class="btn btn-sm btn-danger" data-toggle="tooltip" title="Eliminar Registro" onclick="eliminar('${row.cod_producto}')">
                                <i class="bi bi-trash"></i>
                            </button>`;
                },
                width: "5%",
                orderable: false,
                className: "text-center",
                responsivePriority: 1 // Modificar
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
/**
 * Función para personalizar el documento PDF generado por DataTables.
 * @param {object} doc El objeto de documento PDF de pdfMake.
 */
function personalizarDataTable(doc) {
    doc.pageMargins = [ 20, 80, 20, 20 ];

    // 3. Ancho de las columnas
    if (doc.content && doc.content.length > 1 && doc.content[1].table) {
        doc.content[1].table.widths = ['5%', '15%', '10%', '10%', '10%', '10%', '5%', '10%', '5%', '15%'];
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
function cargarComboProveedores() {
    // var combo = document.getElementById("proveedor");
    // combo.innerHTML = ""; // Vacía todas las opciones
    // $('#proveedor').append($('<option>').text('INDEFINIDO').attr('value', ''));
    // $.ajax({
    //     type: 'POST',
    //     url: '../../servicios/BaseDatos.php',
    //     data: {
    //         "concepto": 'obtener',
    //         "tabla": 'proveedores',
    //         "campos": 
    //                 'cod_proveedor,'+
    //                 'nombre_proveedor',
    //         "condicion": ' "1=1" LIMIT 10 '
    //     }
    // })
    // .done(function(json) {
    //     if (json.operacion === "false") {
    //         toastr.error("No se pudo obtener los proveedores por un error, avise al Desarrollador del Sistema!...", "Atención:");
    //         console.log("Error!. Depurando, respuesta del servidor: \n\n" + json.mensaje);
    //     }else{
    //         $.each(json, function(i, obj){
    //             $('#proveedor').append($('<option>').text(obj.nombre_proveedor).attr('value', obj.cod_proveedor));
    //         });
    //     }
    // })
    // .fail(function (jqXHR, textStatus, errorThrown) {
    //     console.log("Error!. Depurando, respuesta del servidor: \n\n" + jqXHR.responseText);
    //     toastr.error("Hubo un error al comunicarse con el servidor...", "Atención:");
    // });
}

var dataTableProveedores;
function cargarGrillaProveedores() {
    if ($.fn.dataTable.isDataTable('#proveedores-grid')) {
        dataTableProveedores.destroy();
    }
    dataTableProveedores = $('#proveedores-grid').DataTable({
        pageLength: 10, // Cantidad de registros que se va a ver
        lengthChange: false,
        "language": {
            "url": "../../js/datatables_es.json"
        },
        "processing": true,
        "serverSide": true,
        "ajax": {
            url: "../../servicios/BaseDatos.php",
            type: "post",
            data: {
                "concepto": 'cargarGrilla3',
                "tabla": 'proveedores',
                "condicion": '',
                "campos": 
                    'cod_proveedor,'+
                    'nombre_proveedor,'+
                    'ruc_proveedor'
            }
        },
        responsive: true,
        columnDefs: [
            { 
                targets: 0, 
                visible: false, 
                responsivePriority: 1, 
                data: 'cod_proveedor' 
            },
            { 
                targets: 1, 
                responsivePriority: 1, 
                data: 'nombre_proveedor' 
            },
            { 
                targets: 2, 
                responsivePriority: 2, 
                data: 'ruc_proveedor' 
            },
            {
                targets: 3,
                data: null,
                render: function (data, type, row) {
                    return `<button class="btn btn-info btn-sm" onclick="buscarProveedor('cod_proveedor = ${row.cod_proveedor}'); $('#modal-proveedores').modal('hide');"><i class="bi bi-hand-index"></i></button>`;
                },
                width: "5%",
                orderable: false,
                className: "text-center",
                responsivePriority: 1
            }
        ]
    });
}
async function buscarProveedor(condicion) {
    let proveedor = await obtenerRegistro2(
        'proveedores',
        'cod_proveedor,ruc_proveedor,nombre_proveedor',
        condicion
    );
    if(proveedor.length > 0){
        $('#codProveedor').val(proveedor[0].cod_proveedor);
        $('#nombreProveedor').val(proveedor[0].nombre_proveedor);
    }else{
        $('#codProveedor').val('');
        $('#nombreProveedor').val('');
    }
}


