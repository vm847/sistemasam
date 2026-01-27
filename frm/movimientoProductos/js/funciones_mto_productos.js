var productos = [];
var cuotasInterno = [];

$(document).ready(function () {
    if(!verificarSesion()){
        return false;
    }
    if(verificarRol()){
        if(sessionStorage.cod_mto){
            eventos();
            nuevo();
            mostrarMovimiento(sessionStorage.cod_mto);
            delete sessionStorage.cod_mto;
        }else{
            eventos();
            nuevo();
        }
    }
});



function eventos(){
    // Evento para teclas especiales (Enter y F1) adaptado para compras
    $(document).keydown(function(event) {
        // Si se presiona Enter, navega entre campos
        if (event.key === 'Enter') {
            sePresionoEnter();
        }
        // Si se presiona F1, muestra modales de búsqueda
        if (event.key === 'F1') {
            event.preventDefault(); // Previene la acción predeterminada (ayuda del navegador)
            let elementoConFoco = document.activeElement.id;
            if(elementoConFoco == 'codigoBarras'){
                $('#modal-productos').modal('show');
                cargarGrillaProductos();            
            }
        }
    });

    // Botón salir
    $('#salir').on('click', function () {
        if(sessionStorage.direccion){
            location.href = sessionStorage.direccion;
            delete sessionStorage.direccion;
        }else{
            location.href = '../../menu.html';
        }
    });

    // Botón nuevo
    $('#nuevo').on('click', function () {
        nuevo();
    });

    // Botón anular
    $('#anular').on('click', function () {
        eliminarRegistro();
    });

    // Navegación entre compras
    $('#posterior').on('click', function () {
        navegarMovimiento(1);
    });
    $('#anterior').on('click', function () {
        navegarMovimiento(-1);
    });

    // Botón informe (puedes implementar el modal de informe de Movimientos si lo necesitas)
    $('#informe').on('click', function () {
        location.href = '../informes/informe_mto_productos.html';
        sessionStorage.direccion = '../movimientoProductos/mto_productos.html';
    });
    $('#fechaInicio').on('change', function () {
        obtenerInforme();
    });
    $('#fechaFin').on('change', function () {
        obtenerInforme();
    });

    // Eliminar registro
    $('#cmdeliminar').on('click', function () {
        eliminarRegistro();
    });

    // Agregar producto
    $('#agregar').on('click', function (event) {
        agregarProducto(event);
    });

    // Guardar Movimiento
    $('#guardarMovimiento').on('click', function () {
        guardarMovimiento(event);
    });


    // Buscar producto al salir del campo código de barras
    $('#codigoBarras').on('focusout', function () {
        buscarProducto();
    });

    // Actualizar subtotal al cambiar cantidad o precio unitario
    $('#cantidad').on('input', function () {
        updateSubtotal();
    });
    $('#precioUnitario').on('input', function () {
        updateSubtotal();
    });
}
function sePresionoEnter(){
    let elementoConFoco = document.activeElement.id;
    // console.log(elementoConFoco);
    if(elementoConFoco){
        switch (elementoConFoco) {
            case 'fecha': $('#concepto').focus();break;
            case 'concepto': $('#comentario').focus();break;
            case 'comentario': $('#codigoBarras').focus();break;
            case 'codigoBarras': $('#cantidad').focus();break;
            case 'cantidad': $('#agregar').focus();break;
            default:break;
        }
    }
}

async function nuevo(){
    habilitarCampos(true);
    limpiarCampos();
    $('#codTemporal').val(await obtenerMaxCodigo('movimiento_productos','cod_movimiento_producto'));
    $('#fecha').val(moment().format('YYYY-MM-DD HH:mm:ss'));
    $('#concepto').focus();
}

const navegarMovimiento = async (valor) => {
    let codActual = $('#codigo').val(); // Obtiene el código actual
    let codigo;
    let codMayor = $('#codTemporal').val() - 1;
    console.log("🚀 ~ navegarMovimiento ~ codMayor:", codMayor)

    if (codActual !== "") {
        codigo = parseInt(codActual) + valor; // Suma o resta según el valor
        if (codigo >= 1 && codigo <= codMayor) { 
            if(await verificarMovimiento(codigo)){
                mostrarMovimiento(codigo); // Muestra la Movimiento correspondiente
            }else{
                if(valor < 0){
                    navegarMovimiento(valor - 1);
                }else{
                    navegarMovimiento(valor + 1);
                }
            }
        }
    } else {
        if (valor < 0 && codMayor >=1) {
            codigo = parseInt($('#codTemporal').val()) + valor;
            if(codigo >= 0 && codigo <= codMayor){
                if(await verificarMovimiento(codigo)){
                    mostrarMovimiento(codigo); 
                }else{
                    navegarMovimiento(valor - 1);
                }
            }
        } else if (valor > 0 && codMayor >=1) {
            codigo = $('#codTemporal').val() - valor; // Muestra el último registro guardado
            if(codigo >= 0 && codigo <= codMayor){
                if(await verificarMovimiento(codigo)){
                    mostrarMovimiento(codigo);
                }else{
                    navegarMovimiento(valor + 1);
                }
            }
        }
    }
}
function verificarMovimiento(codigo) {
    return new Promise((resolve, reject) => {
        $.ajax({
            type: 'POST',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'obtener',
                "tabla": 'movimiento_productos',
                "campos": 'estado_movimiento',
                "condicion": 'cod_movimiento_producto = ' + codigo
            }
        })
        .done(function(json) {
            if (json.operacion === "false" || json.length === 0) {
                resolve(false); // Resuelve con false si no se encuentra la compra
            } else {
                let estado = false;
                $.each(json, function(i, obj) {
                    if (obj.estado_movimiento === "ACTIVO") {
                        estado = true; // Establece el estado a true si es ACTIVO
                        return false; // Sale del bucle $.each
                    }
                });
                resolve(estado); // Resuelve con el estado final
            }
        })
        .fail(function(jqXHR) {
            console.log("Error!. Depurando, respuesta del servidor: \n\n" + jqXHR.responseText);
            toastr.error("Verificar Compra Hubo un error al comunicarse con el servidor...", "Atención:");
            reject(false); // Rechaza la promesa en caso de error
        });
    });
}
const mostrarMovimiento = async (codigo) =>{
    habilitarCampos(false);
    $('#formProductos').prop('hidden', true);
    $('#totales')[0].reset();
    const tabla = document.getElementById("tabla").getElementsByTagName('tbody')[0];
    tabla.innerHTML = "";
    await obtenerDatos(codigo);
}
function habilitarCampos(accion){
    $('#guardarMovimiento').prop('disabled', !accion);
    if(sessionStorage.rol == 'ADMINISTRADOR'){
        $('#anular').prop('hidden', accion);
    }else{
        $('#anular').prop('hidden', true);
    }
    $('#concepto').prop('disabled', !accion);
    $('#comentario').prop('disabled', !accion);
    $('#fecha').prop('disabled', !accion);
    $('#formProductos').prop('hidden', !accion);
    $('#colAcciones').prop('hidden', !accion);
}
function limpiarCampos(){
    $('#formMovimiento')[0].reset();
    $('#formProductos')[0].reset();
    $('#totales')[0].reset();
    const tabla = document.getElementById("tabla").getElementsByTagName('tbody')[0];
    tabla.innerHTML = ""; // Vaciar el contenido del <tbody>
    $('#verCuotas').prop('hidden', true);

}
const obtenerDatos = async(codigo) =>{
    let movimiento = await obtenerRegistro2(
        'movimiento_productos',
        'cod_movimiento_producto, concepto_movimiento_producto, fecha_movimiento_producto, comentario',
        'cod_movimiento_producto = ' + codigo
    )
    if(movimiento.length > 0){
        $('#codigo').val(movimiento[0].cod_movimiento_producto);
        $('#fecha').val(movimiento[0].fecha_movimiento_producto);
        $('#concepto').val(movimiento[0].concepto_movimiento_producto);
        $('#comentario').val(movimiento[0].comentario);
    }else{
        return toastr.error('No se pudo otener la cabecera', 'Atención');
    }
    let detalle = await obtenerRegistro2(
        'detalle_movimiento_productos dm JOIN productos pr ON dm.cod_producto=pr.cod_producto ',
        'dm.cod_detalle_movimiento_producto, dm.cod_cabecera_movimiento_producto, dm.cod_producto, pr.descripcion_producto, dm.iva_producto, dm.cantidad, dm.precio',
        'dm.cod_cabecera_movimiento_producto = ' + movimiento[0].cod_movimiento_producto
    );
    $('#detalleMovimiento').empty();
    if(detalle.length > 0){
        detalle.forEach(item => {
            $('#detalleMovimiento').append(`
                <tr>
                    <td class"cod_producto">${item.cod_producto}</td>
                    <td hidden>${item.iva_producto}</td>
                    <td>${item.descripcion_producto || 'No se encontro el producto'}</td>
                    <td class"cantidad_producto">${item.cantidad}</td>
                    <td class"precio_producto">${formatoNumero(item.precio)}</td>
                    <td>${formatoNumero(item.cantidad * item.precio)}</td>
                </tr>
            `);
        });
    calcularTotal();
    }else{
        return toastr.error('No se pudo otener el detalle', 'Atención');
    }
}



const guardarMovimiento = async (event) => {
    event.preventDefault(); 
    // Implementar la lógica para guardar la Movimiento
    // console.log('guardarMovimiento');
    const codigo = await obtenerMaxCodigo('movimiento_productos','cod_movimiento_producto');
    const fecha = $('#fecha').val();
    const concepto = $('#concepto').val();
    const comentario = $('#comentario').val();
    const total = $('#totalMovimiento').val();

    if (!total || total == 0) {
        return toastr.error("Debes Cargar almenos un producto.", "Atención:");
    }
    
    let detalleCabecera = `${codigo}%777%${concepto}%777%${fecha}%777%${comentario}`;
    let detalle = await combertirDetalle();
    
    $.ajax({
        type: 'POST',
        url: "../../servicios/BaseDatos.php",
        data: {
            "concepto": 'guardarTransaccion',
            "tablas": "movimiento_productos,detalle_movimiento_productos",
            "campos": "cod_movimiento_producto," +
                    "concepto_movimiento_producto," +
                    "fecha_movimiento_producto," +
                    "comentario" +
                    "|;" +
                    "cod_cabecera_movimiento_producto," +
                    "cod_producto," +
                    "cantidad," +
                    "precio," +
                    "iva_producto",
            "valores": `${detalleCabecera}%999%${detalle}`
        },
        success: async function(json) {
            var respuesta = json.operacion;
            if (respuesta === "true") {       
                let registros = obtenerDetalleComoArray();
                console.log("🚀 ~ guardarMovimiento ~ registros:", registros)

                if(concepto == 'AJUSTE DE STOCK POSITIVO'){
                    registros.forEach(function(registros) {
                        actualizarStock(registros.codigoProducto, registros.cantidad);
                    });
                }else{
                    registros.forEach(function(registros) {
                        actualizarStock(registros.codigoProducto, (parseFloat(registros.cantidad) * (-1)));
                    });
                }

                toastr["success"]("Transaccion Guardada");
                await nuevo();
                navegarMovimiento(-1);
            } else {
                toastr.error("No se pudo crear por un error, avise al Desarrollador del Sistema!...", "Atención:");
                console.log("Error!. Depurando, respuesta del servidor: \n\n" + json.mensaje);
            }
        },
        error: function(xhr, status, error) {
            console.log("Error!. Depurando, respuesta del servidor: \n\n" + error.responseText);
            toastr["error"]("Hubo un error al comunicarse con el servidor...", "Atención:");
        }
    })
}

const eliminarRegistro = async () => {
    Swal.fire({
        title: "Anular Movimiento?",
        text: "No se puede revertir!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Si",
        cancelButtonText: "No"
    }).then((result) => {
        if (result.isConfirmed) {
            let codigoMto = parseInt($('#codigo').val());
            let concepto = $('#concepto').val();
            $.ajax({
                type: 'POST',
                url: "../../servicios/BaseDatos.php",
                data: {
                    "concepto": 'modificar',
                    "tabla": "movimiento_productos",
                    "campos": "estado_movimiento",
                    "valores": `INACTIVO`,
                    "condicion": `cod_movimiento_producto = ${codigoMto}` 
                },
                success: function(json) {
                        let productos = obtenerDetalleComoArray();
                        if(concepto == 'AJUSTE DE STOCK POSITIVO'){
                            for(element of productos){
                                actualizarStock(element.codigoProducto, (parseFloat(element.cantidad) * (-1)));
                            }
                        }else{
                            for(element of productos){
                                actualizarStock(element.codigoProducto, element.cantidad);
                            }
                        }
                }
            });

            Swal.fire({
                icon: 'success',
                title: 'Movimiento anulado correctamente',
                showConfirmButton: false,
                timer: 1500
            }).then(() => {
                nuevo();
            });
        }
    })
}

function obtenerDetalleComoArray(){
    var table = $('#tabla');
    productos = [];
    let numeroFilas = table.find('tr').length - 1; 

    for (let x = 1; x <= numeroFilas; x++) {
        var nuevo = {
            codigoCabecera: parseInt($('#codTemporal').val()),
            codigoProducto: table.find('tr').eq(x).find('td').eq(0).text(),
            iva: table.find('tr').eq(x).find('td').eq(1).text(),
            cantidad: table.find('tr').eq(x).find('td').eq(3).text().replace(/\./g, ''),
            precio: table.find('tr').eq(x).find('td').eq(4).text().replace(/\./g, '')
        };
        productos.push(nuevo);
    }
    return productos;
}
async function combertirDetalle(){   
    var registros = obtenerDetalleComoArray();
    let codigoCabecera = await obtenerMaxCodigo('movimiento_productos','cod_movimiento_producto');
    var cadena = [];
    registros.forEach(function(registros) {
        cadena.push(`${codigoCabecera}%777%${registros.codigoProducto}%777%${registros.cantidad}%777%${registros.precio}%777%${registros.iva}`);
    });
    
    // Une los elementos del array con "|;" y asigna el resultado a una variable
    var resultado = cadena.join('%888%');
    console.log("🚀 ~ combertirDetalle ~ resultado:", resultado)
    
    // Muestra el resultado
    return resultado;
}

function agregarProducto(event) {
    event.preventDefault();
    const codigoProducto= $('#codigoProducto').val();
    const ivaProducto= $('#ivaProducto').val();
    const codigoBarras = $('#codigoBarras').val();
    const nombreProducto = $('#nombreProducto').val();
    const cantidad = $('#cantidad').val();
    const precioUnitario = $('#precioUnitario').val().replace(/\./g, '');

    // Validar las entradas
    if (!codigoBarras) {
        $('#codigoBarras').focus();
        return toastr.error("El código de barras es requerido.", "Atención:");
    }
    if (!cantidad || cantidad <= 0) {
        $('#cantidad').focus();
        return toastr.error("La cantidad debe ser mayor que 0.", "Atención:");
    }
    if (!precioUnitario || precioUnitario <= 0) {
        $('#precioUnitario').focus();
        return toastr.error("El precio unitario debe ser mayor que 0.", "Atención:");
    }

    const subtotal = (cantidad * precioUnitario);

    $('#detalleMovimiento').append(`
        <tr>
            <td>${codigoProducto}</td>
            <td hidden>${ivaProducto}</td>
            <td>${nombreProducto}</td>
            <td>${formatoNumero(parseFloat(cantidad))}</td>
            <td>${formatoNumero(parseFloat(precioUnitario).toFixed(2))}</td>
            <td>${formatoNumero(subtotal.toFixed(2))}</td>
            <td><button type="button" class="btn btn-danger btn-sm" onclick="eliminarProducto(this)">Eliminar</button></td>
        </tr>
    `);

    calcularTotal();

    $('#codigoBarras').val('');
    $('#nombreProducto').val('');
    $('#cantidad').val('');
    $('#precioUnitario').val('');
    $('#subtotal').val('');
    $('#codigoBarras').focus();
}

function eliminarProducto(button) {
    $(button).closest('tr').remove();
    calcularTotal();
}

function calcularTotal() {
    let total = 0;
    let exenta = 0;
    let iva5 = 0;
    let iva10 = 0;
    let ivaTotal = 0;
    $('#detalleMovimiento tr').each(function () {
        const iva = $(this).find('td:nth-child(2)').text();
        const subtotal = parseFloat($(this).find('td:nth-child(6)').text().replace(/\./g, ''));
        total += isNaN(subtotal) ? 0 : subtotal;

        if(iva == 'EXENTA'){
            exenta += subtotal;
        }
        if(iva == '5%'){
            iva5 += subtotal/21;
            ivaTotal += subtotal/21;
        }
        if(iva == '10%'){
            iva10 += subtotal/11;
            ivaTotal += subtotal/11;
        }
        
    });
    $('#exentas').val(formatoNumero(exenta));
    $('#iva5').val(formatoNumero(iva5));
    $('#iva10').val(formatoNumero(iva10));
    $('#totalIva').val(formatoNumero(ivaTotal));
    $('#totalMovimiento').val(formatoNumero(total));
}

function updateSubtotal() {
    const cantidad = parseFloat($('#cantidad').val().replace(/\./g, '')) || 0;
    const precioUnitario = parseFloat($('#precioUnitario').val().replace(/\./g, '')) || 0;
    const subtotal = (cantidad * precioUnitario);
    $('#subtotal').val(formatoNumero(subtotal));
}



async function buscarProducto(codBarras = $('#codigoBarras').val()) {
    if(codBarras){
        let producto = await obtenerRegistro2(
            `productos`, 
            `cod_producto,codigo_barras_producto,descripcion_producto,precio_unitario_producto,tipo_iva_producto`, 
            `codigo_barras_producto = "${codBarras}" AND estado_producto = "ACTIVO" AND tipo_producto NOT IN ('HONORARIO', 'LABORATORIO', 'ESTUDIO', 'OTROS', 'EQUIPO')`
        );
        if(producto.length > 0){
            $('#codigoProducto').val(producto[0].cod_producto);
            $('#codigoBarras').val(producto[0].codigo_barras_producto)
            $('#ivaProducto').val(producto[0].tipo_iva_producto);
            $('#nombreProducto').val(producto[0].descripcion_producto);
            $('#cantidad').val(1);
            $('#cantidad').focus();
            $('#precioUnitario').val(formatoNumero(producto[0].precio_unitario_producto));
            updateSubtotal();
            $('#modal-productos').modal('hide');
        }else{
            $('#codigoBarras').val('')
            $('#codigoProducto').val('');
            $('#nombreProducto').val('');
            $('#ivaProducto').val('');
            $('#precioUnitario').val('');
            $('#subtotal').val(0);     
            toastr.info("No se encontro el producto", "Información:");
        }
    }
}




var dataTable; // Variable global para el DataTable


function cargarGrillaProductos() {
    if ($.fn.dataTable.isDataTable('#productos-grid')) {
        dataTable.destroy();
    }
    dataTable = $('#productos-grid').DataTable({
        pageLength: 10,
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
            type: "post",
            data: {
                "concepto": 'cargarGrilla2',
                "tabla": 'productos',
                "condicion": `estado_producto = "ACTIVO" AND tipo_producto NOT IN ('HONORARIO', 'LABORATORIO', 'ESTUDIO', 'OTROS', 'EQUIPO')`,
                "campos": `
                    cod_producto%999%
                    codigo_barras_producto%999%
                    descripcion_producto%999%
                    tipo_producto%999%
                    precio_unitario_producto
                `,
                "orderby": ` descripcion_producto ASC `
            }
        },
        responsive: true,
        columnDefs: [
            { 
                visible: false, 
                responsivePriority: 1, 
                targets: 0, 
                data: 'cod_producto' 
            },
            {                      
                width: "50%", 
                responsivePriority: 1, 
                targets: 1, 
                data: 'descripcion_producto' 
            },
            {                      
                width: "20%", 
                responsivePriority: 2, 
                targets: 2, 
                data: 'tipo_producto'
            },
            {                      
                width: "20%", 
                responsivePriority: 2, 
                targets: 3, 
                data: null,
                render: function(data, type, row) {
                    return row.precio_unitario_producto.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
                }
             },
            {
                width: "10%", 
                data: null,                     
                orderable: false, 
                className: "text-center", 
                responsivePriority: 1, 
                targets: 4,
                render: function (data, type, row) {
                    return `<button type="button" class="btn btn-info btn-sm" onclick="buscarProducto('${row.codigo_barras_producto}'); $('#modal-productos').modal('hide');"><i class="bi bi-hand-index"></i></button>`;
                },
            }
        ]
    });
}

