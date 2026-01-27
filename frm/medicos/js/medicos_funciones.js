let tabla = "Medico";
let tablas = "Medicos"


$(document).ready(function () {
    if(!verificarSesion()){
        return false;
    }
    if(verificarRol()){
        cargarGrilla();
    }
});




$(document).keydown(function(event) {
    // Verifica si la tecla presionada es F1
    if (event.key === 'Enter') {
        sePresionoEnter();
    }
});

function sePresionoEnter(){
    let elementoConFoco = document.activeElement.id;
    // console.log(elementoConFoco);
    if(elementoConFoco){
        switch (elementoConFoco) {
            case 'especialidad': $('#honorario').focus();break;
            case 'honorario': $('#precio').focus();break;
            case 'precio': $('#btnAgregarEspecialidad').focus();break;
            default:break;
        }
    }
}

function salir(){
    window.location.href = '../../menu.html';
}
function cerrarModal(){    
    $('#modal-abm').modal('hide');
}
// Evento para el botón "Agregar Especialidad" en el modal de especialidades
$('#btnAgregarEspecialidad').on('click', function (event) {
    agregarEspecialiad(event);
});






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
function especialidades(codigo) {  
    $('#codMedico').val(codigo);
    $('#modalEspecialidades').modal('show');
    cargarComboEspecialidades();
    cargarEspecialidadesAsignadas();
    // Aquí podrías cargar las especialidades disponibles y asignadas si es necesario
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
    $("#apellido").prop("readonly",!accion);
    $("#ci").prop("readonly",!accion);
    $("#fechaN").prop("readonly",!accion);
    $("#sexo").prop("disabled",!accion);
    $("#registro").prop("readonly",!accion);
    $("#direccion").prop("readonly",!accion);
    $("#telefono").prop("readonly",!accion);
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
    
    var codigo = await obtenerMaxCodigo('medicos','cod_medico');
    var nombre = $("#nombre").val().toUpperCase();
    var apellido = $("#apellido").val().toUpperCase();
    var ci = $("#ci").val();
    var fechaN = $("#fechaN").val();
    var sexo = $("#sexo").val().toUpperCase();
    var registro = $("#registro").val().toUpperCase();
    var direccion = $("#direccion").val().toUpperCase();
    var telefono = $("#telefono").val().toUpperCase();
    var comentario = $("#comentario").val().toUpperCase();

    
    if(ci){
        if(await verificarDuplicidad('medicos', 'ci_medico', ci, 'cod_medico', codigo)){
            toastr.error("Ya existe un medico con el mismo numero de CI", "Atención:");
            $('#ci').focus();
            return false;
        }
    }

    try {
        $.ajax({
            type: 'POST',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'guardar',
                "tabla": 'medicos',
                "campos":   'cod_medico,' +
                            'nombre_medico,'+ 
                            'apellido_medico,' + 
                            'ci_medico,' + 
                            'fecha_nacimiento_medico,' +
                            'sexo_medico,' +
                            'num_registro_medico,' +
                            'direccion_medico,' +
                            'telefono_medico,' +
                            'comentario',
                'valores': codigo + "|;" +
                nombre + "|;" +
                apellido + "|;" +
                ci + "|;" +
                fechaN + "|;" +
                sexo + "|;" +
                registro + "|;" +
                direccion + "|;" +
                telefono + "|;" +
                comentario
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
            toastr.error("Hubo un error al comunicarse con el servidor...", "Atención:");
        })
        .always(function () {
        })    
    }catch (error) {
        console.error('Error al crear el registro: ', error);
        toastr.error("Hubo un error inesperado.", "Atención:");
    }  
}
async function modificarRegistro() {
    var codigo = $("#codigo").val();
    var nombre = $("#nombre").val().toUpperCase();
    var apellido = $("#apellido").val().toUpperCase();
    var ci = $("#ci").val();
    var fechaN = $("#fechaN").val();
    var sexo = $("#sexo").val().toUpperCase();
    var registro = $("#registro").val().toUpperCase();
    var direccion = $("#direccion").val().toUpperCase();
    var telefono = $("#telefono").val().toUpperCase();
    var comentario = $("#comentario").val().toUpperCase();
    
    if(ci){
        if(await verificarDuplicidad('medicos', 'ci_medico', ci, 'cod_medico', codigo)){
            toastr.error("Ya existe un medico con el mismo numero de CI", "Atención:");
            $('#ci').focus();
            return false;
        }
    }
    try {
        $.ajax({
            type: 'POST',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'modificar',
                "tabla": 'medicos',
                "campos": 
                    'nombre_medico,'+ 
                    'apellido_medico,' + 
                    'ci_medico,' + 
                    'fecha_nacimiento_medico,' +
                    'sexo_medico,' +
                    'num_registro_medico,' +
                    'direccion_medico,' +
                    'telefono_medico,' +
                    'comentario',
                'valores': 
                    nombre + "|;" +
                    apellido + "|;" +
                    ci + "|;" +
                    fechaN + "|;" +
                    sexo + "|;" +
                    registro + "|;" +
                    direccion + "|;" +
                    telefono + "|;" +
                    comentario,
                'condicion': "cod_medico = " + codigo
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
        console.error('Error al actualizar el registro: ', error);
        toastr["error"]("Hubo un error inesperado.", "Atención:");
    }  
}
function eliminarRegistro() {
    $.ajax({
            type: 'POST',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'eliminar',
                "tabla": 'medicos',
                "condicion": 'cod_medico=' + $("#codigo").val()
            }
        })
        .done(function(json) {
            if (json.operacion === "false") {
                toastr.error("No se pudo eliminar por un error, avise al Desarrollador del Sistema!...", "Atención:");
                console.log("Error!. Depurando, respuesta del servidor: \n\n" + json.mensaje);
            }else{
                cargarGrilla();           
                $('#modal-abm').modal('hide'); 
                toastr["success"]("Medico Eliminado");
            }
        })
        .fail(function (jqXHR, textStatus, errorThrown) {
            console.log("Error!. Depurando, respuesta del servidor: \n\n" + jqXHR.responseText);
            toastr.error("Hubo un error al comunicarse con el servidor...", "Atención:");
        });
}

async function agregarEspecialiad(event){
    event.preventDefault();
    let codigo_medico_especialidad = await obtenerMaxCodigo('medico_especialidad','cod_medico_especialidad');
    let codigo_honorario_medico = await obtenerMaxCodigo('honorario_medico','cod_honorario_medico');
    let cod_medico = $('#codMedico').val();
    let cod_especialidad = $('#especialidad').val();
    let honorario = $('#honorario').val().replace(/\./g, '');
    let precio = $('#precio').val().replace(/\./g, '');

    let existe = await obtenerRegistro2('medico_especialidad','cod_medico_especialidad, cod_medico', 'cod_medico =' + cod_medico + ' AND cod_especialidad = ' + cod_especialidad);
    if(existe.length > 0){
        toastr.error("Este médico ya cuenta con esta especialidad.", "Atención:");
        $('#especialidad').focus();
        return false;
    }
    if (!honorario) {
        toastr.error("Debe ingresar el honorario del médico.", "Atención:");
        $('#honorario').focus();
        return false;
    }
    if (!precio) {
        toastr.error("Debe ingresar el precio para el paciente.", "Atención:");
        $('#precio').focus();
        return false;
    }
    if(parseFloat(honorario) > parseFloat(precio)){
        toastr.error("El Costo Médico no puede ser mayor al Costo Paciente.", "Atención:");
        $('#precio').focus();
        return false;
    }

    $.ajax({
        type: 'POST',
        url: '../../servicios/BaseDatos.php',
        data: {
            concepto: 'guardar',
            tabla: 'medico_especialidad',
            campos: 'cod_medico_especialidad, cod_medico, cod_especialidad',
            valores: `${codigo_medico_especialidad}|;${cod_medico}|;${cod_especialidad}`
        }
    })
    .done(function (json) {
        if (json.operacion === "true") {
            $.ajax({
                type: 'POST',
                url: '../../servicios/BaseDatos.php',
                data: {
                    concepto: 'guardar',
                    tabla: 'honorario_medico',
                    campos: 'cod_honorario_medico, cod_medico, cod_especialidad, costo_medico, costo_paciente',
                    valores: `${codigo_honorario_medico}|;${cod_medico}|;${cod_especialidad}|;${honorario}|;${precio}`
                }
            })
            .done(function (json) {
                if (json.operacion === "true") {
                    // Mostrar alerta de éxito usando SweetAlert (swal)
                    swal.fire({
                        title: "¡Éxito!",
                        text: "Especialidad agregada correctamente.",
                        icon: "success",
                        button: "Aceptar"
                    });
                    $('#especialidad').prop('selectedIndex', 0);
                    $('#honorario').val('');
                    $('#precio').val('');
                    cargarEspecialidadesAsignadas();
                } else {
                    toastr.error('No se pudo agregar la especialidad. ' + (json.mensaje || ''), 'Atención:');
                }
            })
            .fail(function (jqXHR, textStatus, errorThrown) {
                toastr.error('Error al comunicarse con el servidor.', 'Atención:');
                console.log("Error!. Depurando, respuesta del servidor: \n\n" + jqXHR.responseText);
            });
        } else {
            toastr.error('No se pudo agregar la especialidad. ' + (json.mensaje || ''), 'Atención:');
        }
    })
    .fail(function (jqXHR, textStatus, errorThrown) {
        toastr.error('Error al comunicarse con el servidor.', 'Atención:');
        console.log("Error!. Depurando, respuesta del servidor: \n\n" + jqXHR.responseText);
    });
}

async function quitarEspecialidad(codMedico, codEspecialidad) {
    // Confirmar con el usuario antes de eliminar
    swal.fire({
        title: "¿Está seguro?",
        text: "¿Desea quitar esta especialidad asignada al médico?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Sí, quitar",
        cancelButtonText: "Cancelar"
    }).then((result) => {
        if (result.isConfirmed) {
            // Eliminar de honorario_medico
            $.ajax({
                type: 'POST',
                url: '../../servicios/BaseDatos.php',
                data: {
                    concepto: 'eliminar',
                    tabla: 'honorario_medico',
                    condicion: `cod_medico = ${codMedico} AND cod_especialidad = ${codEspecialidad}`
                }
            })
            .done(function(json) {
                if (json.operacion === "true") {
                    // Eliminar de medico_especialidad
                    $.ajax({
                        type: 'POST',
                        url: '../../servicios/BaseDatos.php',
                        data: {
                            concepto: 'eliminar',
                            tabla: 'medico_especialidad',
                            condicion: `cod_medico = ${codMedico} AND cod_especialidad = ${codEspecialidad}`
                        }
                    })
                    .done(function(json2) {
                        if (json2.operacion === "true") {
                            swal.fire({
                                title: "¡Eliminado!",
                                text: "La especialidad fue quitada correctamente.",
                                icon: "success",
                                button: "Aceptar"
                            });
                            cargarEspecialidadesAsignadas();
                        } else {
                            toastr.error('No se pudo quitar la especialidad de la tabla medico_especialidad. ' + (json2.mensaje || ''), 'Atención:');
                        }
                    })
                    .fail(function(jqXHR, textStatus, errorThrown) {
                        toastr.error('Error al comunicarse con el servidor.', 'Atención:');
                        console.log("Error!. Depurando, respuesta del servidor: \n\n" + jqXHR.responseText);
                    });
                } else {
                    toastr.error('No se pudo quitar la especialidad de la tabla honorario_medico. ' + (json.mensaje || ''), 'Atención:');
                }
            })
            .fail(function(jqXHR, textStatus, errorThrown) {
                toastr.error('Error al comunicarse con el servidor.', 'Atención:');
                console.log("Error!. Depurando, respuesta del servidor: \n\n" + jqXHR.responseText);
            });
        }
    });
}




function obtenerDatos(codigo) {
    $.ajax({
            type: 'POST',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'obtener',
                "tabla": 'medicos',
                "campos": 
                        'cod_medico,'+
                        'nombre_medico,'+
                        'apellido_medico,'+
                        'ci_medico,'+
                        'fecha_nacimiento_medico,'+
                        'sexo_medico,'+
                        'num_registro_medico,'+
                        'direccion_medico,'+
                        'telefono_medico,'+
                        'comentario',
                "condicion": "cod_medico = " + codigo
            }
        })
        .done(function(json) {
            if (json.operacion === "false") {
                toastr.error("No se pudo obtener los datos por un error, avise al Desarrollador del Sistema!...", "Atención:");
                console.log("Error!. Depurando, respuesta del servidor: \n\n" + json.mensaje);
            }else{
                $.each(json, function(i, obj){
                    $("#codigo").val(obj.cod_medico);
                    $("#nombre").val(obj.nombre_medico);
                    $("#apellido").val(obj.apellido_medico);
                    $("#ci").val(obj.ci_medico);
                    $("#fechaN").val(obj.fecha_nacimiento_medico);
                    var combo = document.getElementById('sexo');
                    for (var i = 0; i < combo.options.length; i++) {
                        if (combo.options[i].text == obj.sexo_medico) {
                            combo.selectedIndex = i; // Seleccionar la opción
                            break; // Salir del bucle
                        }
                    }
                    $("#registro").val(obj.num_registro_medico);
                    $("#direccion").val(obj.direccion_medico);
                    $("#telefono").val(obj.telefono_medico);
                    $("#comentario").val(obj.comentario);
                });
            }
        })
        .fail(function (jqXHR, textStatus, errorThrown) {
            console.log("Error!. Depurando, respuesta del servidor: \n\n" + jqXHR.responseText);
            toastr.error("Hubo un error al comunicarse con el servidor...", "Atención:");
        });
}
async function cargarComboEspecialidades() {  
    let especialidades = await obtenerRegistro2('especialidades', 'cod_especialidad,nom_especialidad', '1=1');
    $('#especialidad').empty();
    if(especialidades.length > 0){
        especialidades.forEach(element =>{
            $('#especialidad').append($('<option>', {
                value: element.cod_especialidad,
                text: element.nom_especialidad
            }));
        })
    }
}
var dataTable; // Variable global para el DataTable
var dataTableEspecialidades;
function cargarGrilla() {
    if ($.fn.dataTable.isDataTable('#tabla')) {
        dataTable.destroy();    
    }
    dataTable = $('#tabla').DataTable({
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
                title: 'LISTA DE MEDICOS', 
                filename: 'medicos - ' + moment().format('DD-MM-YYYY HH-mm-ss'),
                orientation: 'landscape',
                pageSize: 'A4', 
                exportOptions: {
                    columns: [0, 1, 2, 3, 4, 5, 6, 8]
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
            type: "post",  // method, por defecto get
            data:{
                "concepto": 'cargarGrilla3',
                "tabla": 'medicos',
                "condicion": '',
                "campos": 'cod_medico,' +
                    'nombre_medico,'+ 
                    'apellido_medico,' + 
                    'ci_medico,' + 
                    'fecha_nacimiento_medico,' +
                    'sexo_medico,' +
                    'num_registro_medico,' +
                    'direccion_medico,' +
                    'telefono_medico,' +
                    'comentario'
            },               
        },
        responsive: true,
        columnDefs: [
            {
                targets: 0,
                visible: false,
                responsivePriority: 1,
                data: "cod_medico"
            },
            {
                targets: 1,
                responsivePriority: 1,
                data: "nombre_medico"
            },
            {
                targets: 2,
                responsivePriority: 3,
                data: "apellido_medico"
            },
            {
                targets: 3,
                responsivePriority: 3,
                data: "ci_medico"
            },
            {
                targets: 4,
                responsivePriority: 2,
                data: "fecha_nacimiento_medico"
            },
            {
                targets: 5,
                responsivePriority: 2,
                data: "sexo_medico"
            },
            {
                targets: 6,
                responsivePriority: 2,
                data: "num_registro_medico"
            },
            {
                targets: 7,
                responsivePriority: 2,
                data: "direccion_medico"
            },
            {
                targets: 8,
                responsivePriority: 2,
                data: "telefono_medico"
            },
            {
                targets: 9,
                responsivePriority: 2,
                data: "comentario"
            },
            {
                targets: 10,
                data: null,
                render: function (data, type, row) {
                    return `
                        <button type="button" class="btn btn-sm btn-primary" data-toggle="tooltip" title="Modificar Especialidad" onclick="especialidades('${row.cod_medico}')">
                            <i class="bi bi-person-vcard-fill"></i>
                        </button>
                        <button type="button" class="btn btn-sm btn-primary" data-toggle="tooltip" title="Modificar Registro" onclick="modificar('${row.cod_medico}')">
                            <i class="bi bi-pencil-square"></i>
                        </button>
                        <button type="button" class="btn btn-sm btn-danger" data-toggle="tooltip" title="Eliminar Registro" onclick="eliminar('${row.cod_medico}')">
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

    $('[data-toggle="tooltip"]').tooltip({
        container: 'body',
        placement: "top",
        html: true
    });
}
function cargarEspecialidadesAsignadas() {
    if ($.fn.dataTable.isDataTable('#tablaEspecialidadesAsignadas')) {
        dataTableEspecialidades.destroy();
    }
    dataTableEspecialidades = $('#tablaEspecialidadesAsignadas').DataTable({
        pageLength: 10,
        dom: 'frtip',
        "language": {
            "url": "../../js/datatables_es.json"
        },
        "processing": true,
        "serverSide": true,
        "ajax": {
            url: "../../servicios/BaseDatos.php",
            type: "post",  // method, por defecto get
            data:{
                "concepto": 'cargarGrilla3',
                "tabla":    'medicos m '+
                            'JOIN honorario_medico h ON m.cod_medico = h.cod_medico '+
                            'JOIN especialidades e ON h.cod_especialidad = e.cod_especialidad ',
                "condicion": 'm.cod_medico = ' + $('#codMedico').val(),
                "campos": 
                    'h.cod_honorario_medico,'+
                    'm.cod_medico,'+
                    'e.cod_especialidad,'+
                    'e.nom_especialidad,'+
                    'h.costo_medico,'+
                    'h.costo_paciente'
            },               
        },
        responsive: true,
        columnDefs: [
            {
                targets: 0,
                visible: false,
                responsivePriority: 2,
                data: "cod_honorario_medico",
                name: "cod_honorario_medico"
            },
            {
                targets: 1,
                responsivePriority: 1,
                data: "nom_especialidad",
                name: "nom_especialidad"
            },
            {
                targets: 2,
                responsivePriority: 2,
                data: null,
                name: "costo_medico",
                render: function (data,type, row) {  
                    return formatoNumero(row.costo_medico);
                }
            },
            {
                targets: 3,
                responsivePriority: 2,
                data: null,
                name: "costo_paciente",
                render: function (data,type, row) {  
                    return formatoNumero(row.costo_paciente);
                }
            },
            {
                targets: 4,
                data: null,
                render: function (data, type, row) {
                    return `
                        <button type="button" class="btn btn-sm btn-danger" data-toggle="tooltip" title="Eliminar Especialidad" onclick="quitarEspecialidad('${row.cod_medico}', '${row.cod_especialidad}')">
                            <i class="bi bi-x-circle"></i>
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
        doc.content[1].table.widths = ['5%', '21%', '20%', '12%', '12%', '10%', '10%', '10%'];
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



