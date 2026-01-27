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
    $('#fechaDesde').val(moment().format('YYYY-MM-DD 00:00:00'));
    $('#fechaHasta').val(moment().format('YYYY-MM-DD 23:59:59'));
}
function filtrar(){
    let condicion = '';
    let fechaDesde = $('#fechaDesde').val();
    let fechaHasta = $('#fechaHasta').val();
    let concepto = $('#concepto').val();
    let estado = $('#estado').val();
    
    if (fechaDesde && fechaHasta) {
        condicion += `mp.fecha_movimiento_producto >= '${fechaDesde}' AND mp.fecha_movimiento_producto <= '${fechaHasta}'`;
    } else{
        Swal.fire({
            icon: 'warning',
            title: 'Debes seleccionar las fechas',
            showConfirmButton: true
        });
        return;
    }
    if(concepto != 'TODOS'){
        condicion += ` AND mp.concepto_movimiento_producto = '${concepto}'`;
    }
    if(estado != 'TODOS'){
        condicion += ` AND mp.estado_movimiento = '${estado}'`;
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
function mostrarMto(codigo){
    sessionStorage.cod_mto = codigo;
    sessionStorage.direccion = '../informes/informe_mto_productos.html';
    location.href = '../movimientoProductos/mto_productos.html';
}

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
                "concepto": 'reporteMtoProductos',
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
                title: 'Reporte de Movimiento de Productos',
                filename: 'reporteMtoProductos - ' + moment().format('DD-MM-YYYY HH-mm-ss'),
                orientation: 'landscape',
                pageSize: 'A4',
                exportOptions: {
                    columns: [0,1,2,3,4]
                },
                customize: function (doc) {
                    personalizarDataTable(doc);
                }
            },
            {
                extend: 'print',
                text: '<i class="bi bi-printer-fill"></i> Imprimir',
                titleAttr: 'Imprimir',
                exportOptions: {
                    columns: [0,1,2,3,4]
                },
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
            if (data.estado_movimiento == 'ACTIVO') {
                $('td', row).addClass('bg-white text-dark');
            } else {
                $('td', row).addClass('bg-secondary text-white');
            }
        },
        columnDefs: [
            // Columna 0: Código (oculta, pero con alta prioridad de respuesta)
            { 
                targets: 0, 
                responsivePriority: 2, 
                data: 'cod_movimiento_producto',
                name: 'mp.cod_movimiento_producto',
            },
            // Columna 1: Fecha
            { 
                targets: 1, 
                responsivePriority: 1, 
                data: null,
                name: 'mp.fecha_movimiento_producto',
                render: function (data,type,row) {  
                    return formatearFechaHoraDeyyyy_a_dd_mm_yyyy(row.fecha_movimiento_producto);
                }
            },
            // Columna 2: Paciente
            { 
                targets: 2, 
                responsivePriority: 2, 
                data: 'concepto_movimiento_producto',
                name: 'mp.concepto_movimiento_producto'
            },
            // Columna 3: Factura
            { 
                targets: 3, 
                responsivePriority: 2, 
                data: null,
                className: 'text-end',
                render: function(data,type,row){ 
                    return `${formatoNumero(row.total)}`;
                },
                name: 'total'
            },
            { 
                targets: 4, 
                responsivePriority: 2, 
                data: null,
                name: 'mp.estado_movimiento',
                render: function(data,type,row){
                    if(row.estado_movimiento == 'ACTIVO'){
                        return '<div class="text-center"><span style="background: #fff; display: inline-block; border-radius: 50%; padding: 4px 8px;"><i class="bi bi-check-circle-fill text-success" title="Activo"></i> </span>ACTIVO</div>';
                    }else{
                        return '<div class="text-center"><span style="background: #fff; display: inline-block; border-radius: 50%; padding: 4px 8px;"><i class="bi bi-x-circle-fill text-danger" title="Inactivo"></i></span> INVACTIVO</div>';
                    }
                }
            },
            // Columna 7: Acción (ver)
            {
                targets: 5,
                data: null,
                render: function (data, type, row) {
                    if(row.estado_movimiento == 'ACTIVO'){
                        return `<a class="btn btn-info btn-sm" onclick="mostrarMto('${row.cod_movimiento_producto}')" title="Ver movimiento"><i class="bi bi-hand-index"></i></a>`;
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


/**
 * Función para personalizar el documento PDF generado por DataTables.
 * @param {object} doc El objeto de documento PDF de pdfMake.
 */
function personalizarDataTable(doc) {
    doc.pageMargins = [ 50, 80, 20, 20 ]; 

    if (doc.content && doc.content.length > 1 && doc.content[1].table) {
        doc.content[1].table.widths = ['10%', '15%', '50%', '15%', '10%'];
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