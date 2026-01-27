let tabla = "Agendamiento";
let tablas = "Agendamientos"
let accion = '';

$(document).ready(function () {
    if(!verificarSesion()){
        return false;
    }
    if(verificarRol()){
        eventos();
        agendasDelDia();
    }
});

function eventos() {  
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
            if(elementoConFoco == 'codMedico'){
                $('#modal-medicos').modal('show');
                cargarGrillaMedicos();            
            }
    
        }
    });
    function sePresionoEnter(event){
        let elementoConFoco = document.activeElement.id;
        if(elementoConFoco){
            switch (elementoConFoco) {
                case 'fecha ': $('#hora').focus();break;
                case 'hora': $('#horaLlegada').focus();break;
                case 'horaLlegada': $('#motivo').focus();break;
                case 'codPaciente': $('#codMedico').focus();break;
                case 'codMedico': $('#comentario').focus();break;
                case 'motivo': $('#codPaciente').focus();break;
                case 'estado': $('#comentario').focus();break;
                case 'comentario': $('#guardar').focus();break;
                default:break;
            }
        }
        
    }
    $('#cerrar').click(function(){
        $('#modal-abm').modal('hide');
    });
    $('#codPaciente').focusout(function(){
        buscarPaciente();
    });
    $('#codMedico').focusout(function(){
        buscarMedico();
    });
    // Validar fechas y cargar la grilla con la condición adecuada al cambiar fechaDesde o fechaHasta
    $('#fechaDesde').change(function(){
        agendamientosPorRango();
    });
    $('#fechaHasta').change(function(){
        agendamientosPorRango();
    });
}

function salir(){
    window.location.href = '../../menu.html';
}


async function agendasDelDia(){
    await $('#fechaDesde').val(moment().format('YYYY-MM-DD'));
    await $('#fechaHasta').val(moment().format('YYYY-MM-DD'));
    cargarGrilla();
}
function agendamientosPorRango(){
    let fechaDesde = $('#fechaDesde').val();
    let fechaHasta = $('#fechaHasta').val();
    console.log("🚀 ~ $ ~ fechaHasta:", fechaHasta)
    
    if (!fechaDesde || !fechaHasta) {
        toastr.warning('Debe seleccionar ambas fechas.', 'Atención:');
        return;
    }
    if (moment(fechaDesde).isAfter(fechaHasta)) {
        toastr.error('La fecha "Desde" no puede ser mayor que la fecha "Hasta".', 'Error de Fechas');
        return;
    }
    let condicion = `ag.fecha_agendamiento >= '${fechaDesde}' AND ag.fecha_agendamiento <= '${fechaHasta}'`;
    cargarGrilla(condicion);
}

function nuevo(){
    document.getElementById('form' + tablas).reset();
    $('#fecha').val(obtenerFechaActual());
    $('#hora').val(obtenerHoraActual());
    desabilitarCampos(false);
    habilitarCamposNuevo(true);
    accion = 'nuevo';
    $('#modal-abm').modal('show'); // Mostrar el modal para nuevo registro
    $('#codPaciente').focus();
}
function modificar(codigo){
    obtenerDatos(codigo);
    habilitarCamposModificar(true);
    accion = 'modificar';
    $('#modal-abm').modal('show'); // Mostrar el modal de edición
}

function habilitarCamposNuevo(accion){
    $('#fecha').prop('readonly', !accion);
    $('#hora').prop('readonly', !accion);
    $('#horaLlegada').prop('readonly', accion);
    $('#codPaciente').prop('readonly', !accion);
    $('#btnBuscarPaciente').prop('readonly', !accion);
    $('#codMedico').prop('readonly', !accion);
    $('#btnBuscarMedico').prop('readonly', !accion);
    $('#motivo').prop('readonly', !accion); 
    $('#estado').prop('disabled', accion); 
    $('#comentario').prop('readonly', !accion); 
    $('#guardar').prop('disabled', !accion); 
}
function habilitarCamposModificar(accion){
    $('#fecha').prop('readonly', accion);
    $('#hora').prop('readonly', accion);
    $('#horaLlegada').prop('readonly', !accion);
    $('#codPaciente').prop('readonly', accion);
    $('#btnBuscarPaciente').prop('readonly', accion);
    $('#codMedico').prop('readonly', !accion);
    $('#btnBuscarMedico').prop('readonly', !accion);
    $('#motivo').prop('readonly', !accion); 
    $('#estado').prop('disabled', !accion); 
    $('#comentario').prop('readonly', !accion); 
    $('#guardar').prop('disabled', !accion);
}
function desabilitarCampos(accion){
    $('#fecha').prop('disabled', accion);
    $('#hora').prop('disabled', accion);
    $('#horaLlegada').prop('disabled', accion);
    $('#codPaciente').prop('disabled', accion);
    $('#btnBuscarPaciente').prop('disabled', accion);
    $('#codMedico').prop('disabled', accion);
    $('#btnBuscarMedico').prop('disabled', accion);
    $('#motivo').prop('disabled', accion); 
    $('#estado').prop('disabled', accion); 
    $('#comentario').prop('disabled', accion); 
    $('#guardar').prop('disabled', accion);
}


function guardarRegistro(event){
    event.preventDefault();    
    if(accion === 'nuevo'){//Nuevo registro
        crearRegistro();
    }else{
        if(accion === 'modificar'){//modificar registro
            modificarRegistro();
        }
    }
}
const crearRegistro = async () => {
    var codigo = await obtenerMaxCodigo('agendamientos', 'cod_agendamiento');
    var fecha = $("#fecha").val();
    var hora = $("#hora").val();
    var codPaciente = $("#codPaciente").val();
    var paciente = $("#paciente").val();
    var codMedico = $("#codMedico").val();
    var medico = $("#medico").val();
    var motivo = $("#motivo").val();
    var horaLlegada = $("#horaLlegada").val();
    var estado = $("#estado").val().toUpperCase();
    var comentario = $("#comentario").val().toUpperCase();
    var fecha_insercion = moment().format("YYYY-MM-DD HH:mm:ss");


    if(paciente == ""){
        toastr["error"]("Debe seleccionar un paciente...", "Atención:");
        $('#codPaciente').focus();
        return false;
    }
    if(medico == ""){
        toastr["error"]("Debe seleccionar un médico...", "Atención:");
        $('#codMedico').focus();
        return false;   
    }
    
    var horaAD = obtenerRangoDeTiempo(hora);
    var verificarDisponibilidad = await obtenerRegistro('agendamientos', 'cod_agendamiento', `fecha_agendamiento = '${fecha}' AND hora_agendamiento between '${horaAD.inicio}' AND '${horaAD.fin}' AND cod_medico_agendamiento = ${codMedico} AND cod_agendamiento != ${codigo} AND estado_agendamiento != 'CANCELADO'`);
    if(verificarDisponibilidad){
        toastr["error"]("El médico seleccionado ya tiene un agendamiento en ese horario, el tiempo de espera mínimo es de 15 minutos", "Atención:");
        return false;
    }
    try {
        $.ajax({
            type: 'POST',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'guardar',
                "tabla": 'agendamientos',
                "campos":`
                    cod_agendamiento,
                    fecha_agendamiento,
                    hora_agendamiento,
                    cod_paciente_agendamiento,
                    cod_medico_agendamiento,
                    tipo_agendamiento,
                    hora_llegada_agendamiento,
                    estado_agendamiento,
                    comentario_agendamiento,
                    fecha_insercion
                `,
                "valores": `${codigo}|;${fecha}|;${hora}|;${codPaciente}|;${codMedico}|;${motivo}|;${horaLlegada}|;${estado}|;${comentario}|;${fecha_insercion}`
            }
        })
        .done(function (json) {
            var respuesta = json.operacion;
            if (respuesta === "true") {
                cargarGrilla();
                $('#modal-abm').modal('hide');
                Swal.fire({
                    icon: 'success',
                    title: '¡Guardado!',
                    text: 'Nuevo agendamiento guardado',
                    timer: 1800,
                    showConfirmButton: false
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
    }catch (error) {
        console.error('Error al verificar duplicidad:', error);
        toastr["error"]("Hubo un error inesperado.", "Atención:");
    }  
}
async function modificarRegistro() {
    var codigo = $("#codigo").val();
    var fecha = $("#fecha").val();
    var hora = $("#hora").val();
    var paciente = $("#paciente").val();
    var codPaciente = $("#codPaciente").val();
    var medico = $("#medico").val();
    var codMedico = $("#codMedico").val();
    var motivo = $("#motivo").val();
    var horaLlegada = $("#horaLlegada").val();
    var estado = $("#estado").val().toUpperCase();
    var comentario = $("#comentario").val().toUpperCase();
    
    if(paciente == ""){
        toastr["error"]("Debe seleccionar un paciente...", "Atención:");
        $('#codPaciente').focus();
        return false;
    }
    if(medico == ""){
        toastr["error"]("Debe seleccionar un médico...", "Atención:");
        $('#codMedico').focus();
        return false;   
    }
    
    var horaAD = obtenerRangoDeTiempo(hora);
    if(estado != 'CANCELADO'){
        // Verificar si ya existe un agendamiento en ese rango de tiempo para el mismo médico (excepto el actual)
        var existeAgendamiento = await obtenerRegistro2(
            'agendamientos',
            'cod_agendamiento',
            `fecha_agendamiento = '${fecha}' AND hora_agendamiento between '${horaAD.inicio}' AND '${horaAD.fin}' AND cod_medico_agendamiento = ${codMedico} AND cod_agendamiento != ${codigo} AND estado_agendamiento != "CANCELADO"`
        );
        if (existeAgendamiento.length > 0) {
            toastr["error"]("El médico ya tiene un agendamiento en ese horario...", "Atención:");
            return false;
        }
    }

    try {
        $.ajax({
            type: 'POST',
            url: '../../servicios/BaseDatos.php',
            data: {
                "concepto": 'modificar',
                "tabla": 'agendamientos',
                "campos":`
                    fecha_agendamiento,
                    hora_agendamiento,
                    cod_paciente_agendamiento,
                    cod_medico_agendamiento,
                    tipo_agendamiento,
                    hora_llegada_agendamiento,
                    estado_agendamiento,
                    comentario_agendamiento
                `,
                "valores": `${fecha}|;${hora}|;${codPaciente}|;${codMedico}|;${motivo}|;${horaLlegada}|;${estado}|;${comentario}`,
                "condicion": "cod_agendamiento = " + codigo
            }
        })
        .done(function (json) {
            var respuesta = json.operacion;
            if (respuesta === "true") {     
                $('#modal-abm').modal('hide');
                Swal.fire({
                    icon: 'success',
                    title: 'Agendamiento actualizado',
                    text: 'El agendamiento ha sido actualizado correctamente.',
                    showConfirmButton: false,
                    timer: 1800,
                    timerProgressBar: true
                });
                cargarGrilla();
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
        console.error('Error al verificar duplicidad:', error);
        toastr["error"]("Hubo un error inesperado.", "Atención:");
    }  
}


const obtenerMedico = async () => {
    let codigo = $("#codMedico").val();
    if(codigo != ""){
        var medico = await obtenerRegistro2(`medicos`, `CONCAT(nombre_medico, ' ', apellido_medico) as medico`, `cod_medico = ${codigo}`);
        if(medico.length > 0){
            $("#medico").val(medico[0].medico);
        }else{
            $("#medico").val('');
            $("#codMedico").val('');
        }
    }
}

function obtenerDatos(codigo) { 
    $.ajax({
            type: 'POST',
            url: '../../servicios/BaseDatos.php',
            data: {
                "concepto": 'obtener',
                "tabla": 'agendamientos ag JOIN medicos me ON ag.cod_medico_agendamiento=me.cod_medico JOIN pacientes pa ON ag.cod_paciente_agendamiento=pa.cod_paciente',
                "campos": 
                    'ag.cod_agendamiento,'+
                    'ag.fecha_agendamiento,'+
                    'ag.hora_agendamiento,'+
                    'pa.cod_paciente,'+
                    'CONCAT(pa.nombre_paciente, " ", pa.apellido_paciente) AS paciente,'+
                    'me.cod_medico,'+
                    'CONCAT(me.nombre_medico, " ", me.apellido_medico) AS medico,'+
                    'ag.tipo_agendamiento,'+
                    'ag.hora_llegada_agendamiento,'+
                    'ag.estado_agendamiento,'+
                    'ag.fecha_insercion,'+
                    'ag.comentario_agendamiento',
                "condicion": "cod_agendamiento = " + codigo
            }
        })
        .done(function(json) {
            if (json.operacion === "false") {
                toastr.error("No se pudo obtener los datos por un error, avise al Desarrollador del Sistema!...", "Atención:");
                console.log("Error!. Depurando, respuesta del servidor: \n\n" + json.mensaje);
            }else{
                $.each(json, function(i, obj){
                    $("#codigo").val(obj.cod_agendamiento);
                    $("#fecha").val(obj.fecha_agendamiento);
                    if(moment(obj.fecha_insercion).isBefore(moment().format("YYYY-MM-DD"))){
                        desabilitarCampos(true);
                    }else{
                        desabilitarCampos(false);
                    }
                    $("#hora").val(obj.hora_agendamiento);
                    $("#codPaciente").val(obj.cod_paciente);
                    $("#paciente").val(obj.paciente);
                    $("#codMedico").val(obj.cod_medico);
                    $("#medico").val(obj.medico);
                    var combo = document.getElementById('motivo');
                    for (var i = 0; i < combo.options.length; i++) {
                        if (combo.options[i].text == obj.tipo_agendamiento) {
                            combo.selectedIndex = i; // Seleccionar la opción
                            break; // Salir del bucle
                        }
                    }
                    $("#horaLlegada").val(obj.hora_llegada_agendamiento);
                    var combo = document.getElementById('estado');
                    for (var i = 0; i < combo.options.length; i++) {
                        if (combo.options[i].text == obj.estado_agendamiento) {
                            combo.selectedIndex = i; // Seleccionar la opción
                            break; // Salir del bucle
                        }
                    }   
                    $("#comentario").val(obj.comentario_agendamiento);
                });
            }
        })
        .fail(function (jqXHR, textStatus, errorThrown) {
            console.log("Error!. Depurando, respuesta del servidor: \n\n" + jqXHR.responseText);
            toastr.error("Hubo un error al comunicarse con el servidor...", "Atención:");
        });
}

var dataTable; // Variable global para el DataTable

function cargarGrilla(
    condicion = `ag.fecha_agendamiento >= '${$('#fechaDesde').val() || moment().format('YYYY-MM-DD')}' AND ag.fecha_agendamiento <= '${$('#fechaHasta').val() || moment().format('YYYY-MM-DD')}'`
) {

    if ($.fn.dataTable.isDataTable('#tabla-agendamientos')) {
        dataTable.destroy();
    }

    dataTable = $('#tabla-agendamientos').DataTable({
        pageLength: 50, // Cantidad de registros que se va a ver
        dom: 'Bfrtip',
        buttons: [
            {
                text: '<i class="bi bi-plus-circle-fill"></i> Nuevo Agendamiento',
                action: function (e, dt, node, config) {
                    nuevo();
                },
                className: 'info',
                title: 'Agendamientos',
                titleAttr: 'Nuevo Agendamiento',
            },
            {
                extend: 'excelHtml5',
                className: 'success',
                title: 'Agendamientos',
                titleAttr: 'Exportar a Excel',
                text: '<i class="bi bi-file-earmark-excel-fill"></i>',
            },
            {
                extend: 'pdfHtml5',
                className: 'danger',
                title: 'Lista de Agendamientos',
                filename: 'agendamientos - ' + moment().format('DD-MM-YYYY HH-mm-ss'),
                titleAttr: 'Exportar a PDF',
                text: '<i class="bi bi-file-earmark-pdf-fill"></i>',
                pageSize: 'A4',
                orientation: 'landscape',
                exportOptions: {
                    columns: [0, 1, 2, 3, 4, 5, 6, 7]
                },
                customize: function (doc) {
                    personalizarDataTable(doc);
                }
            },
            {
                extend: 'print',
                className: 'primary',
                title: 'Agendamientos',
                titleAttr: 'Imprimir',
                text: '<i class="bi bi-printer-fill"></i>',
            },
            {
                extend: 'colvis',
                className: 'info',
                title: 'Agendamientos',
                titleAttr: 'Mostrar/Ocultar Columnas',
                text: '<i class="bi bi-eye-fill"></i>',
            }
        ],
        "language": {
            "url": "../../js/datatables_es.json"
        },
        "processing": true,
        "serverSide": true,
        "ajax": {
            url: "../../servicios/BaseDatos.php", // json datasource
            type: "post",  // method, por defecto get
            data:{
                "concepto": 'cargarGrilla3',
                "tabla": 'agendamientos ag JOIN medicos me ON ag.cod_medico_agendamiento=me.cod_medico JOIN pacientes pa ON ag.cod_paciente_agendamiento=pa.cod_paciente ',
                "campos": 'ag.cod_agendamiento,' 
                        + 'ag.fecha_agendamiento,' 
                        + 'ag.hora_agendamiento,' 
                        + 'pa.ci_paciente,'
                        + 'pa.nombre_paciente,'
                        + 'pa.apellido_paciente,' 
                        + 'me.nombre_medico,'
                        + 'me.apellido_medico,' 
                        + 'ag.tipo_agendamiento,' 
                        + 'ag.hora_llegada_agendamiento,' 
                        + 'ag.estado_agendamiento,' 
                        + 'ag.comentario_agendamiento'
                    ,
                "condicion": condicion               
            },
            
        },
        createdRow: function(row, data, dataIndex) {
            switch (data.estado_agendamiento) {
                case 'PENDIENTE':
                    $('td', row).addClass('pendiente');
                    break;
                case 'A CONFIRMAR':
                    $('td', row).addClass('aConfirmar');
                    break;
                case 'ATENDIDO':
                    $('td', row).addClass('atendido');
                    break;
                case 'CANCELADO':
                    $('td', row).addClass('cancelado');
                    break;
                default:
                    break;
            }
        },
        responsive: true,
        columnDefs: [
            { 
                data: 'cod_agendamiento', 
                visible: false, 
                responsivePriority: 1, 
                targets: 0 
            },
            { 
                data: null,                 
                className: "text-center", 
                responsivePriority: 1, 
                targets: 1,
                render: function(data,type, row){
                    return formatearFechaDeyyyy_a_dd_mm_yyyy(row.fecha_agendamiento);
                }
            },
            { 
                data: 'hora_agendamiento', 
                className: "text-center", 
                responsivePriority: 3, 
                targets: 2 
            },
            { 
                data: null, 
                className: "text-star", 
                responsivePriority: 1, 
                targets: 3,
                render: function(data, type, row) {
                    // Mostrar nombre y apellido del paciente usando template literals
                    return `${row.nombre_paciente ? row.nombre_paciente : ''} ${row.apellido_paciente ? row.apellido_paciente : ''}`;
                }
            },
            { 
                data: null, 
                className: "text-star", 
                responsivePriority: 2, 
                targets: 4,
                render: function(data, type, row) {
                    // Mostrar nombre y apellido del médico usando template literals
                    return `${row.nombre_medico ? row.nombre_medico : ''} ${row.apellido_medico ? row.apellido_medico : ''}`;
                }
            },
            { 
                data: 'tipo_agendamiento', 
                className: "text-center", 
                responsivePriority: 2, 
                targets: 5 
            },
            { 
                data: 'hora_llegada_agendamiento', 
                className: "text-center", 
                responsivePriority: 2, 
                targets: 6 
            },
            { 
                data: 'estado_agendamiento', 
                className: "text-center", 
                responsivePriority: 1, 
                targets: 7 
            },
            { 
                data: 'comentario_agendamiento', 
                className: "text-center", 
                responsivePriority: 2, 
                targets: 8 
            },
            {
                data: null,
                render: function (data, type, row) {
                    if(row.estado_agendamiento == 'ATENDIDO' && sessionStorage.rol != 'ADMINISTRADOR') return null;
                    return '<button type="button" onclick="modificar(' + row['cod_agendamiento'] + ')"><img data-toggle="tooltip" title="Modificar Registro" src="../../img/update.png"></button>';
                },
                width: "5%",
                orderable: false,
                className: "text-center",
                responsivePriority: 1,
                targets: 9
            }
        ]
    });

    $('[data-toggle="tooltip"]').tooltip({
        container: 'body',
        placement: "top",
        html: true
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
            // responsive: true,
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
async function buscarPaciente(codigo = $("#codPaciente").val()){
    if(codigo){
        let paciente = await obtenerRegistro2(`pacientes`, `cod_paciente,nombre_paciente,apellido_paciente`, `cod_paciente = ${codigo}`);
        if(paciente.length > 0){
            $('#codPaciente').val(paciente[0].cod_paciente);
            $('#paciente').val(paciente[0].nombre_paciente+ ' ' + paciente[0].nombre_paciente);
        }else{
            $('#codPaciente').val('');
            $('#paciente').val('');
            toastr.info("No se encontro al paciente", "Información:");
        }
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
async function buscarMedico(codigo = $('#codMedico').val()){
    if(codigo){
        var medico = await obtenerRegistro2(`medicos`, `cod_medico,nombre_medico,apellido_medico`, `cod_medico = ${codigo}`);
        if(medico.length > 0){
            $('#codMedico').val(medico[0].cod_medico);
            $('#medico').val(medico[0].nombre_medico + ' ' + medico[0].apellido_medico);
        }else{
            $('#codMedico').val('');
            $('#medico').val('');
            toastr.info("No se encontro al medico", "Información:");
        }
    }
}
function personalizarDataTable(doc) {
    doc.pageMargins = [ 20, 80, 20, 20 ];

    // 3. Ancho de las columnas
    if (doc.content && doc.content.length > 1 && doc.content[1].table) {
        doc.content[1].table.widths = ['5%', '10%', '10%', '25%', '20%', '10%', '10%', '10%'];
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
function obtenerRangoDeTiempo(hora) {
    // Dividir hora en partes
    const [h, m, s = "00"] = hora.split(":").map(Number);

    // Crear objeto Date con hora actual del día
    const base = new Date();
    base.setHours(h, m, s);

    // Clonar la fecha
    const antes = new Date(base.getTime() - 14 * 60000); // restar 15 min
    const despues = new Date(base.getTime() + 14 * 60000); // sumar 15 min

    // Función para formatear como HH:mm:ss
    const format = d => d.toTimeString().slice(0, 8);

    return {
        inicio: format(antes),
        fin: format(despues)
    };
}

