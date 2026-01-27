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
            if(elementoConFoco == 'codPaciente'){
                $('#modal-pacientes').modal('show');
                cargarGrillaPacientes();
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
            location.href = sessionStorage.direccion;
            delete sessionStorage.direccion;
        }else{
            window.location.href = '../../menu.html';
        }
    });
    $('#codPaciente').on('focusout', function() {
        buscarPaciente($('#codPaciente').val());
    });
    $('#codMedico').on('focusout', function() {
        buscarMedico($('#codMedico').val());
    });
    $('#btnBuscarPaciente').on('click', function() {
        $('#modal-pacientes').modal('show');
        cargarGrillaPacientes();
    });
    $('#btnBuscarMedico').on('click', function() {
        $('#modal-medicos').modal('show');
        cargarGrillaMedicos();
    });
}

async function sePresionoEnter(event){
    let elementoConFoco = document.activeElement.id;
    if(elementoConFoco){
        switch (elementoConFoco) {
            case 'fechaDesde': $('#fechaHasta').focus();break;
            case 'fechaHasta': $('#numCaja').focus();break;
            case 'numCaja':  $('#codPaciente').focus();break;
            case 'codPaciente':  $('#codMedico').focus();break;
            case 'codMedico':  $('#estado').focus();break;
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
    let numCaja = $('#numCaja').val();
    let codPaciente = $('#codPaciente').val();
    let paciente = $('#paciente').val();
    let codMedico = $('#codMedico').val();
    let medico = $('#medico').val();
    let estado = $('#estado').val();
    // Construir la condición para el informe de ventas según las fechas seleccionadas
    if (fechaDesde && fechaHasta) {
        condicion += `vc.fecha_venta >= '${fechaDesde}' AND vc.fecha_venta <= '${fechaHasta}'`;
    } else{
        Swal.fire({
            icon: 'warning',
            title: 'Debes seleccionar las fechas',
            showConfirmButton: true
        });
        return;
    }
    if(numCaja){
        condicion += ` AND vc.cod_caja_venta = ${numCaja} `;
    }
    if(medico && codMedico){
        condicion += ` AND m.cod_medico = ${codMedico} `;
    }
    if(paciente && codPaciente){
        condicion += ` AND p.cod_paciente = ${codPaciente}`;
    }
    if(estado != 'TODOS'){
        condicion += ` AND vc.estado_venta = '${estado}'`;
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
function mostrarVenta(codigo){
    sessionStorage.cod_venta = codigo;
    sessionStorage.direccion = '../informes/informe_ventas.html';
    location.href = '../ventas/ventas.html';
}

var dataTable;
function cargarGrillaInforme(condicion){
    if ($.fn.dataTable.isDataTable('#tabla-informe')) {
        dataTable.destroy();
    }
    dataTable = $('#tabla-informe').DataTable({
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
                "concepto": 'reporteVentas',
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
                title: 'Reporte de Ventas',
                filename: 'reporte_ventas - ' + moment().format('DD-MM-YYYY HH-mm-ss'),
                orientation: 'landscape',
                pageSize: 'A4',
                exportOptions: {
                    columns: [0,1,2,3,4,5]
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
            if (data.estado_venta == 'ACTIVO') {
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
                data: 'cod_venta',
                name: 'vc.cod_venta',
            },
            // Columna 1: Fecha
            { 
                targets: 1, 
                responsivePriority: 1, 
                data: null,
                name: 'vc.fecha_venta',
                render: function (data,type,row) {  
                    return formatearFechaDeyyyy_a_dd_mm_yyyy(row.fecha_venta);
                }
            },
            // Columna 2: Paciente
            { 
                targets: 2, 
                responsivePriority: 2, 
                data: 'paciente',
                name: 'paciente'
            },
            // Columna 3: Factura
            { 
                targets: 3, 
                responsivePriority: 2, 
                data: null,
                render: function(data,type,row){ return formatearNumFactura(`${data.num_factura}`)},
                name: 'vc.num_factura'
            },
            // Columna 4: Concepto
            { 
                targets: 4, 
                responsivePriority: 2, 
                data: 'concepto',
                name: 'concepto'
            },
            // Columna 5: Total
            { 
                targets: 5, 
                responsivePriority: 2, 
                data: null,
                name: 'vc.total_venta',
                render: function(data,type,row){ 
                    console.log("🚀 ~ cargarGrillaInforme ~ data.total_venta:", data.total_venta)
                    return formatoNumero(data.total_venta)
                },
            },
            // Columna 6: Médico
            { 
                targets: 6, 
                responsivePriority: 2, 
                data: 'medico',
                name: 'medico'
            },
            { 
                targets: 7, 
                responsivePriority: 2, 
                data: null,
                name: 'estado_venta',
                render: function(data,type,row){
                    // Cambiar el icono por un "check-circle" para activo y "x-circle" para inactivo
                    if(row.estado_venta == 'ACTIVO'){
                        return '<div class="text-center"><span style="background: #fff; display: inline-block; border-radius: 50%; padding: 4px 8px;"><i class="bi bi-check-circle-fill text-success" title="Activo"></i></span> ACTIVO</div>';
                    }else{
                        return '<div class="text-center"><span style="background: #fff; display: inline-block; border-radius: 50%; padding: 4px 8px;"><i class="bi bi-x-circle-fill text-danger" title="Inactivo"></i></span> INACTIVO</div>';
                    }
                }
            },
            // Columna 7: Acción (ver)
            {
                targets: 8,
                data: null,
                render: function (data, type, row) {
                    if(row.estado_venta == 'ACTIVO'){
                        return `<a class="btn btn-info btn-sm" onclick="mostrarVenta('${row.cod_venta}')" title="Ver Venta"><i class="bi bi-hand-index"></i></a>`;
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


function cargarGrillaPacientes() {
    // Verifica si el DataTable ya está inicializado
    if (!$.fn.dataTable.isDataTable('#pacientes-grid')) {
        dataTablePacientes = $('#pacientes-grid').DataTable({
            pageLength: 10, // Cantidad de registros que se va a ver
            lengthChange: false,
            "language": {
                "url": "../../js/datatables_es.json"
            },
            info: false,
            pagingType: "full_numbers",
            drawCallback: function () {
                // Aplicar estilo oscuro a los botones de paginación
               $('.paginate_button').addClass('btn btn-light text-dark');
                $('.dataTables_paginate > .pagination').addClass('pagination-light');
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
                        'ruc_paciente,' +
                        'razon_paciente'
                }
            },
            responsive: true,
            columnDefs: [
                { 
                    visible: false, 
                    responsivePriority: 1, 
                    targets: 0, 
                    data: 'cod_paciente' 
                },
                { 
                    responsivePriority: 1, 
                    targets: 1, 
                    data: null,
                    render: function(data, type, row){
                        return `<a>${row.nombre_paciente} ${row.apellido_paciente}</a>`;
                    }
                },
                { 
                    responsivePriority: 2, 
                    targets: 2, 
                    data: 'ci_paciente'  
                },
                { 
                    responsivePriority: 2, 
                    targets: 3, 
                    data: 'ruc_paciente'  
                },
                { 
                    responsivePriority: 2, 
                    targets: 4, 
                    data: 'razon_paciente'  
                },
                {
                    data: null,
                    "render": function (data, type, row) {
                        return `<a onclick="buscarPaciente(' ${row.cod_paciente}'), $('#modal-pacientes').modal('hide')"><i class="bi bi-hand-index"></i></a>`;
                    }, "width": "5%", "orderable": false, className: "text-center", responsivePriority: 1, targets: 5
                }
            ]
        });
    } else {
        // Si ya está inicializado, simplemente actualiza los datos
        dataTablePacientes.ajax.reload(null, false); // false para no resetear la paginación
    }
}
function cargarGrillaMedicos() {
    // Verifica si el DataTable ya está inicializado
    if (!$.fn.dataTable.isDataTable('#medicos-grid')) {

        dataTableMedicos = $('#medicos-grid').DataTable({
            pageLength: 10, // Cantidad de registros que se va a ver
            lengthChange: false,
            "language": {
                "url": "../../js/datatables_es.json"
            },
            info: false,
            pagingType: "full_numbers",
            drawCallback: function () {
                // Aplicar estilo oscuro a los botones de paginación
               $('.paginate_button').addClass('btn btn-light text-dark');
                $('.dataTables_paginate > .pagination').addClass('pagination-light');
            },
            "processing": true,
            "serverSide": true,
            "ajax": {
                url: "../../servicios/BaseDatos.php",
                type: "post",  // method  , by default get
                data: {
                    "concepto": 'cargarGrilla2',
                    "tabla": 'medicos',
                    "condicion": '',
                    "campos": 
                        'cod_medico%999%'+
                        'nombre_medico%999%'+
                        'apellido_medico%999%'+
                        'ci_medico',
                    "orderby": " nombre_medico ASC "
                }
            },
            responsive: true,
            columnDefs: [
                { 
                    data: 'cod_medico',
                    visible: false, 
                    responsivePriority: 1, 
                    targets: 0 
                },
                { 
                    width: "70%",
                    responsivePriority: 1, 
                    targets: 1,
                    data: null,
                    render: function(data, type, row){
                        return `${row.nombre_medico} ${row.apellido_medico}`;
                    }

                },
                { 
                    width: "20%",
                    data: 'ci_medico',
                    responsivePriority: 2, 
                    targets: 2 

                },
                {
                    data: null,
                    width: "10%", 
                    orderable: false, 
                    className: "text-center", 
                    responsivePriority: 1, 
                    targets: 3,
                    render: function (data, type, row) {
                        return `<a onclick="buscarMedico('${row.cod_medico}'),$('#modal-medicos').modal('hide');"><i class="bi bi-hand-index"></i></a>`;
                    }
                }
            ]
        });
    } else {
        // Si ya está inicializado, simplemente actualiza los datos
        dataTableMedicos.ajax.reload(null, false); // false para no resetear la paginación
    }
}

async function buscarPaciente(codigo){
    let paciente = await obtenerRegistro2(`pacientes`, `cod_paciente,nombre_paciente,apellido_paciente`, `cod_paciente = ${codigo}`);
    if(paciente.length > 0){
        $("#codPaciente").val(paciente[0].cod_paciente)
        $('#paciente').val(paciente[0].nombre_paciente + ', ' + paciente[0].apellido_paciente);
    }else{
        $('#paciente').val('');
        $('#codPaciente').val('');
        toastr["error"]("No se encontró el paciente...", "Atención:");
    }
}
async function buscarMedico(codigo){
    var medico = await obtenerRegistro2(`medicos`, `nombre_medico,apellido_medico`, `cod_medico = ${codigo}`);
    if(medico.length > 0){
        $("#codMedico").val(codigo);
        $("#medico").val(medico[0].nombre_medico + ' ' + medico[0].apellido_medico);
    }else{
        $("#medico").val('');
        $("#codMedico").val('');
        toastr["error"]("No se encontró el médico...", "Atención:");
    }   
}



/**
 * Función para personalizar el documento PDF generado por DataTables.
 * @param {object} doc El objeto de documento PDF de pdfMake.
 */

function personalizarDataTable(doc) {
    // Márgenes: [izquierdo, superior, derecho, inferior]
    doc.pageMargins = [ 50, 80, 20, 20 ]; 

    // Ajuste de anchos para las 7 columnas exportadas:
    // ID(10%), Fecha(10%), Cliente(25%), Cond.(10%), Factura(15%), Total(15%), Estado(15%)
    if (doc.content && doc.content.length > 1 && doc.content[1].table) {
        doc.content[1].table.widths = ['10%', '10%', '20%', '10%', '15%', '15%', '15%'];
    }

    // Imagen de fondo (Asegúrate de que fondo() devuelva un base64 válido)
    var pageWidth = 842; // Ancho A4 Landscape aproximado en puntos
    var pageHeight = 595; // Alto A4 Landscape

    doc.content.splice(0, 0, {
        image: fondo(),
        width: pageWidth,
        height: pageHeight,
        absolutePosition: { x: 0, y: 0 },
        margin: [-20, 20, 0, 0],
    });

    // Footer dinámico
    doc['footer'] = (function (page, pages) {
        return {
            columns: [
                { 
                    alignment: 'left', 
                    text: 'Creado el: ' + moment().format('DD/MM/YYYY HH:mm:ss') + ' - Por: ' + (sessionStorage.usuarionombre || 'Sistema'),
                    margin: [20, 0]
                },
                {
                    alignment: 'right',
                    text: ['Página ', { text: page.toString() }, ' de ', { text: pages.toString() }],
                    margin: [0, 0, 20, 0]
                }
            ],
            fontSize: 9
        }
    });
}

