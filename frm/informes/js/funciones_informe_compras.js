$(document).ready(function () {
    if(!verificarSesion()){
        return false;
    }
    if(verificarRol()){
        eventos();
        fechaHoy();
        filtrar();
    } 
});



function eventos(){
    $(document).keydown(function(event) {
        // Verifica si la tecla presionada es F1
        if (event.key === 'Enter') {
            sePresionoEnter(event);
        }
        if (event.key === 'F1') {
            event.preventDefault(); // Previene la acción predeterminada (ayuda del navegador)
            let elementoConFoco = document.activeElement.id;
            if(elementoConFoco == 'codProveedor'){
                $('#modal-proveedores').modal('show');
                cargarGrillaProveedores();
            }
            if(elementoConFoco == 'codMedico' || elementoConFoco == 'codMedico_receta'){
                $('#modal-medicos').modal('show');
                cargarGrillaMedicos();            
            }    
            if(elementoConFoco == 'codMedico_procedimiento'){
                $('#modal-productos').modal('show');
                cargarGrillaProductos();
            }
        }
    });
       
    $('#btnFiltrar').on('click', function() {
        filtrar();
    });
    $('#salir').on('click', function() {
        if(sessionStorage.direccion){
            window.location.href = sessionStorage.direccion;
            delete sessionStorage.direccion;
        }else{
            window.location.href = '../../menu.html';
        }
    });
    $('#codProveedor').on('focusout', function() {
        buscarProveedor('cod_proveedor = ' + $('#codProveedor').val());
    });
    $('#btnBuscarProveedor').on('click', function() {
        $('#modal-proveedores').modal('show');
        cargarGrillaProveedores();
    });
}

async function sePresionoEnter(event){
    let elementoConFoco = document.activeElement.id;
    if(elementoConFoco){
        switch (elementoConFoco) {
            case 'fechaDesde': $('#fechaHasta').focus();break;
            case 'fechaHasta': $('#codProveedor').focus();break;
            case 'codProveedor':  $('#condicion').focus();break;
            case 'condicion':  $('#estado').focus();break;
            case 'estado':  $('#btnFiltrar').focus();break;
            default:break;
        }
    }
    
}

function fechaHoy(){
    $('#fechaDesde').val(moment().format('YYYY-MM-DD'));
    $('#fechaHasta').val(moment().format('YYYY-MM-DD'));
}
function filtrar(){
    let condicion = '';
    let fechaDesde = $('#fechaDesde').val();
    let fechaHasta = $('#fechaHasta').val();
    let codProveedor = $('#codProveedor').val();
    let proveedor = $('#proveedor').val();
    let condicionCompra = $('#condicion').val();
    let estado = $('#estado').val();
    // Construir la condición para el informe de ventas según las fechas seleccionadas
    if (fechaDesde && fechaHasta) {
        condicion += `cc.fecha_comprobante >= '${fechaDesde}' AND cc.fecha_comprobante <= '${fechaHasta}'`;
    } else{
        Swal.fire({
            icon: 'warning',
            title: 'Debes seleccionar las fechas',
            showConfirmButton: true
        });
        return;
    }
    if(proveedor && codProveedor){
        condicion += ` AND cc.cod_proveedor = ${codProveedor}`;
    }
    if(condicionCompra != 'TODOS'){
        condicion += ` AND cc.condicion_compra = '${condicionCompra}'`;
    }
    if(estado != 'TODOS'){
        condicion += ` AND cc.estado_compra = '${estado}'`;
    }
    cargarGrillaInforme(condicion);
}

function formatearNumFactura(numero) {
    // Asegurarse de que el número sea un entero
    numero = parseInt(numero, 10);
    
    // Formatear el número con ceros a la izquierda
    const numeroFormateado = String(numero).padStart(7, '0');
    
    // Devolver en el formato deseado
    return `001-001-${numeroFormateado}`;
}
function mostrarCompra(codigo){
    sessionStorage.cod_compra = codigo;
    sessionStorage.direccion = '../informes/informe_compras.html';
    location.href = '../compras/compras.html';
}

var dataTableProveedores;
var dataTableInforme;
function cargarGrillaInforme(condicion){
    if ($.fn.dataTable.isDataTable('#tabla-informe')) {
        dataTableInforme.destroy();
    }
    dataTableInforme = $('#tabla-informe').DataTable({
        dom: 'Bfrtip', // Agrega los botones
        pageLength: 50, // Cantidad de registros que se va a ver
        info: false,
        paging: true, // Habilita la paginación
        searching: true, // Habilita el buscador
        autoWidth: true, // Ajuste automático de ancho de columnas
        language: {
            url: "../../js/datatables_es.json"
        },
        processing: true,
        serverSide: true,
        ajax: {
            url: "../../servicios/BaseDatos.php",
            type: "post",
            data: {
                "concepto": 'reporteCompras',
                "condicion": condicion || ''
            }
        },
        responsive: true,
        buttons: [
            {
                extend: 'excelHtml5',
                text: '<i class="bi bi-file-earmark-excel-fill"></i> Excel',
                titleAttr: 'Exportar a Excel',
                className: 'success'
            },
            {
                extend: 'pdfHtml5',
                text: '<i class="bi bi-file-earmark-pdf-fill"></i> PDF',
                titleAttr: 'Exportar a PDF',
                className: 'danger',
                title: 'Reporte de Compras',
                filename: 'reporte_compras - ' + moment().format('DD-MM-YYYY HH-mm-ss'),
                orientation: 'landscape',
                pageSize: 'A4',
                exportOptions: {
                    columns: [0,1,2,3,4,5,6]
                },
                customize: function (doc) {
                    personalizarDataTable(doc);
                }
            },
            {
                extend: 'print',
                text: '<i class="bi bi-printer-fill"></i> Imprimir',
                titleAttr: 'Imprimir',
                className: 'primary'
            },
            {
                extend: 'colvis',
                text: '<i class="bi bi-eye-fill"></i> Columnas',
                titleAttr: 'Mostrar/Ocultar Columnas',
                className: 'info'
            }
        ],
        createdRow: function(row, data, dataIndex) {            
            if (data.estado_compra == 'ACTIVO') {
                $('td', row).addClass('bg-white text-dark');
            } else {
                $('td', row).addClass('bg-secondary text-white');
            }
        },
        columnDefs: [
            // Columna 0: Código (oculta, pero con alta prioridad de respuesta)
            { 
                targets: 0, 
                responsivePriority: 1, 
                data: 'cod_compra_cabecera',
                name: 'cc.cod_compra_cabecera',
            },
            // Columna 1: Fecha
            { 
                targets: 1, 
                responsivePriority: 1, 
                data: null,
                name: 'cc.fecha_comprobante',
                render: function (data,type,row) {  
                    return formatearFechaDeyyyy_a_dd_mm_yyyy(row.fecha_comprobante);
                }
            },
            // Columna 2: Paciente
            { 
                targets: 2, 
                responsivePriority: 2, 
                data: 'nombre_proveedor',
                name: 'p.nombre_proveedor'
            },
            // Columna 3: Factura
            { 
                targets: 3, 
                responsivePriority: 2, 
                data: null,
                render: function(data,type,row){ 
                    return `${data.num_comprobante_compra}`;
                },
                name: 'cc.num_comprobante_compra'
            },
            // Columna 4: Concepto
            { 
                targets: 4, 
                responsivePriority: 2, 
                data: 'condicion_compra',
                name: 'cc.condicion_compra'
            },
            // Columna 5: Total
            { 
                targets: 5, 
                responsivePriority: 2, 
                data: null,
                name: 'total_compra',
                render: function(data,type,row){ 
                    return formatoNumero(row.total_compra)
                },
            },
            // Columna 6: Médico
            { 
                targets: 6, 
                responsivePriority: 2, 
                data: null,
                name: 'cc.estado_compra',
                render: function(data,type,row){
                    // Cambiar el icono por un "check-circle" para activo y "x-circle" para inactivo
                    if(row.estado_compra == 'ACTIVO'){
                        return '<div class="text-center"><span style="background: #fff; display: inline-block; border-radius: 50%; padding: 4px 8px;"><i class="bi bi-check-circle-fill text-success" title="Activo"></i></span> ACTIVO</div>';
                    }else{
                        return '<div class="text-center"><span style="background: #fff; display: inline-block; border-radius: 50%; padding: 4px 8px;"><i class="bi bi-x-circle-fill text-danger" title="Inactivo"></i></span> INACTIVO</div>';
                    }
                }
            },
            {
                targets: 7,
                data: null,
                render: function (data, type, row) {
                    if(row.estado_compra == 'ACTIVO'){
                        return `<a class="btn btn-info btn-sm" onclick="mostrarCompra('${row.cod_compra_cabecera}')" title="Ver Compra"><i class="bi bi-hand-index"></i></a>`;
                    }else{
                        return '';
                    }
                 },
                width: "5%",
                orderable: false,
                className: "text-center",
                responsivePriority: 1
            }
        ]
    });
}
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
                    return `<a onclick="buscarProveedor('cod_proveedor = ${row.cod_proveedor}'); $('#modal-proveedores').modal('hide');"><i class="bi bi-hand-index"></i></a>`;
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
        'cod_proveedor,nombre_proveedor',
        condicion
    );
    if(proveedor.length > 0){
        $('#codProveedor').val(proveedor[0].cod_proveedor);
        $('#proveedor').val(proveedor[0].nombre_proveedor);
    }else{
        $('#codProveedor').val('');
        $('#proveedor').val('');
        toastr.info("No se encontro al proveedor", "Información:");  
    }
}


/**
 * Función para personalizar el documento PDF generado por DataTables.
 * @param {object} doc El objeto de documento PDF de pdfMake.
 */
function personalizarDataTable(doc) {
    doc.pageMargins = [ 50, 80, 20, 20 ]; 

    if (doc.content && doc.content.length > 1 && doc.content[1].table) {
        doc.content[1].table.widths = ['10%', '10%', '30%', '15%', '20%', '15%'];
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