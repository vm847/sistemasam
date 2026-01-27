var productos = [];
var cuotasInterno = [];

$(document).ready(function () {
    if(!verificarSesion()){
        return false;
    }
    if(verificarRol()){
        if(sessionStorage.cod_compra){
            eventos();
            nuevo(); 
            mostrarCompra(sessionStorage.cod_compra);
            delete sessionStorage.cod_compra
        }else{
            if(sessionStorage.rol != 'ADMINISTRADOR' && sessionStorage.rol !== 'SECRETARIO'){
                $('#informe').remove();
                $('#anular').remove();
            }
            eventos();
            nuevo(); 
        }
    }
});

function eventos(){
    $(document).keydown(function(event) {
        // Verifica si la tecla presionada es F1
        if (event.key === 'Enter') {
            sePresionoEnter();
        }
        if (event.key === 'F1') {
            event.preventDefault(); // Previene la acción predeterminada (ayuda del navegador)
            let elementoConFoco = document.activeElement.id;
            if(elementoConFoco == 'ruc'){
                $('#modal-proveedores').modal('show');
                cargarGrillaProveedores();
            }
            if(elementoConFoco == 'codigoBarras'){
                $('#modal-productos').modal('show');
                cargarGrillaProductos();            
            }
    
        }
    });
    $('#salir').on('click', function () {
        if(sessionStorage.direccion){
            location.href = sessionStorage.direccion;
            delete sessionStorage.direccion;
        }else{
            location.href = '../../menu.html';
        }
    });
    
    $('#nuevo').on('click', function () {
        nuevo();
    });
    $('#anular').on('click', function () {
        eliminarRegistro();
    });
    $('#posterior').on('click', function () {
        navegarCompra(1);
    });
    $('#anterior').on('click', function () {
        navegarCompra(-1);
    });
    $('#informe').on('click', function () {
        location.href = '../informes/informe_compras.html';
        sessionStorage.direccion = '../compras/compras.html';
    });
    $('#confirmarCuota').on('click', function () {
        guardarCompraCredito(event);
    });
    $('#cancelarCuota').on('click', function () {
        $('#modal-cuotas').modal('hide');
    });
    $('#cmdeliminar').on('click', function () {
        eliminarRegistro();
    });
    $('#agregar').on('click', function () {
        agregarProducto(event);
    });
    $('#guardarCompra').on('click', function () {
        guardarCompra(event);
    });
    $('#verCuotas').on('click', function () {
        verCuota();
    });
    $('#ruc').on('focusout', function () {
        buscarProveedor(`ruc_proveedor = '${$('#ruc').val()}'`);
    });
    $('#codigoBarras').on('focusout', function () {
        if($('#codigoBarras').val()){
            buscarProducto('codigo_barras_producto = ' + $('#codigoBarras').val());
        }else if($('#codigoProducto').val()){
            $('#codigoProducto').val('');
            $('#ivaProducto').val('');
            $('#codigoBarras').val('');
            $('#nombreProducto').val('');
        }
    });
}


async function nuevo(){
    habilitarCampos(true);
    limpiarCampos();
    $('#codTemporal').val(await obtenerMaxCodigo('compras_cabecera', 'cod_compra_cabecera'));
    $('#fecha').val(moment().format('YYYY-MM-DD'));
    $('#fecha').focus();
}

function sePresionoEnter(){
    let elementoConFoco = document.activeElement.id;
    // console.log(elementoConFoco);
    if(elementoConFoco){
        switch (elementoConFoco) {
            case 'fecha': $('#ruc').focus();break;
            case 'ruc': $('#condicion').focus();break;
            case 'condicion': $('#factura').focus();break;
            case 'factura': $('#timbrado').focus();break;
            case 'timbrado': $('#codigoBarras').focus();break;
            case 'codigoBarras': $('#cantidad').focus();break;
            case 'cantidad': $('#precioUnitario').focus();break;
            case 'precioUnitario': $('#agregar').focus();break;
            default:break;
        }
    }
}

const navegarCompra = async (valor) => {
    let codActual = $('#codigo').val(); // Obtiene el código actual
    let codigo;
    let codMayor = $('#codTemporal').val() - 1;
    console.log("🚀 ~ navegarCompra ~ codMayor:", codMayor)

    if (codActual !== "") { // Si codActual no está vacío
        codigo = parseInt(codActual) + valor; // Suma o resta según el valor
        if (codigo >= 1 && codigo <= codMayor) { // Asegúrate de que el código esté dentro del rango
            if(await verificarCompra(codigo)){
                mostrarCompra(codigo); // Muestra la compra correspondiente
            }else{
                if(valor < 0){
                    navegarCompra(valor - 1);
                }else{
                    navegarCompra(valor + 1);
                }
            }


        }
    } else { // Si codActual está vacío
        if (valor < 0 && codMayor >=1) {
            codigo = parseInt($('#codTemporal').val()) + valor; // Muestra el último registro guardado
            if(codigo >= 0 && codigo <= codMayor){
                if(await verificarCompra(codigo)){
                    mostrarCompra(codigo); // Muestra la compra correspondiente
                }else{
                    navegarCompra(valor - 1);
                }
            }
        } else if (valor > 0 && codMayor >=1) {
            codigo = $('#codTemporal').val() - valor; // Muestra el último registro guardado
            if(codigo >= 0 && codigo <= codMayor){
                if(await verificarCompra(codigo)){
                    mostrarCompra(codigo); // Muestra la compra correspondiente
                }else{
                    navegarCompra(valor + 1);
                }
            }
        }
    }
}

function verificarCompra(codigo) {
    return new Promise((resolve, reject) => {
        $.ajax({
            type: 'POST',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'obtener',
                "tabla": 'compras_cabecera',
                "campos": 'estado_compra',
                "condicion": 'cod_compra_cabecera = ' + codigo
            }
        })
        .done(function(json) {
            if (json.operacion === "false" || json.length === 0) {
                resolve(false); // Resuelve con false si no se encuentra la compra
            } else {
                let estado = false;
                $.each(json, function(i, obj) {
                    if (obj.estado_compra === "ACTIVO") {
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

const mostrarCompra = async (codigo) =>{
    habilitarCampos(false);
    $('#totales')[0].reset();
    const tabla = document.getElementById("tabla").getElementsByTagName('tbody')[0];
    tabla.innerHTML = "";
    await obtenerDatos(codigo);
}

function habilitarCampos(accion){
    $('#guardarCompra').prop('disabled', !accion);
    if(sessionStorage.rol === 'ADMINISTRADOR'){
        $('#anular').prop('hidden', accion);
    }else{
        $('#anular').prop('hidden', true);
    }
    $('#ruc').prop('disabled', !accion);
    $('#buscarProveedorBtn').prop('disabled', !accion);
    $('#nombre').prop('disabled', true);
    $('#fecha').prop('disabled', !accion);
    $('#condicion').prop('disabled', !accion);
    $('#factura').prop('disabled', !accion);
    $('#timbrado').prop('disabled', !accion);
    $('#formProductos').prop('hidden', !accion);
    $('#colAcciones').prop('hidden', !accion);
}

function limpiarCampos(){
    $('#formCompra')[0].reset();
    $('#formProductos')[0].reset();
    $('#totales')[0].reset();
    const tabla = document.getElementById("tabla").getElementsByTagName('tbody')[0];
    tabla.innerHTML = ""; // Vaciar el contenido del <tbody>
    $('#verCuotas').prop('hidden', true);

}

const obtenerDatos = async(codigo) =>{
    //obtenen priero los datos de la cabecera
    $.ajax({
        type: 'POST',
        url: "../../servicios/BaseDatos.php",
        data: {
            "concepto": 'obtener',
            "tabla": 'compras_cabecera c JOIN proveedores p ON c.cod_proveedor=p.cod_proveedor',
            "campos": 'cod_compra_cabecera,condicion_compra,ruc_proveedor,nombre_proveedor,fecha_comprobante,timbrado_compra,num_comprobante_compra,estado_compra',
            "condicion": 'c.cod_compra_cabecera = ' + codigo 
        }
    })
    .done(function(json) {
        if (json.operacion === "false" || json.length === 0) {
            console.log('Compra no encontrado: ', json.ruc_proveedor);
        }else{
            $.each(json, function(i, obj){
                $('#codigo').val(obj.cod_compra_cabecera);
                $('#fecha').val(obj.fecha_comprobante);
                $('#ruc').val(obj.ruc_proveedor);
                $('#nombre').val(obj.nombre_proveedor);
                var combo = document.getElementById('condicion');
                for (var i = 0; i < combo.options.length; i++) {
                    if (combo.options[i].text == obj.condicion_compra) {
                        combo.selectedIndex = i; // Seleccionar la opción
                        break; // Salir del bucle
                    }
                }
                $('#factura').val(obj.num_comprobante_compra);
                $('#timbrado').val(obj.timbrado_compra);
                if(obj.condicion_compra === 'CREDITO'){
                    $('#verCuotas').prop('hidden', false);
                }else{
                    $('#verCuotas').prop('hidden', true);
                }
            });
            obtenerDetalle(codigo);
        }
    })
    .fail(function (jqXHR, textStatus, errorThrown) {
        console.log("Error!. Depurando, respuesta del servidor: \n\n" + jqXHR.responseText);
        toastr.error("Hubo un error al comunicarse con el servidor...", "Atención:");
    });
}

function obtenerRegistro(tabla, campo, condicion) {
    return new Promise((resolve, reject) => {
        $.ajax({
            type: 'POST',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'obtener',
                "tabla": tabla,
                "campos": campo,
                "condicion": condicion
            }
        })
        .done(function(json) {
            $.each(json, function(i, obj){
                resolve(obj[campo]);
            })
        })
        .fail(function(jqXHR, textStatus, errorThrown) {
            console.log("Verificar obtension de registro Error. Respuesta del servidor: \n\n" + jqXHR.responseText);
            toastr.error("Hubo un error al comunicarse con el servidor...", "Atención:");
            reject(false);
        });
    });
}

const obtenerDetalle = async (codigo) =>{
    //obtenen priero los datos de la cabecera
    $.ajax({
        type: 'POST',
        url: "../../servicios/BaseDatos.php",
        data: {
            "concepto": 'obtener',
            "tabla": 'compras_detalle c JOIN productos p ON c.cod_producto_compra=p.cod_producto',
            "campos": 'cod_producto_compra,codigo_barras_producto,descripcion_producto,cant_producto_compra,prec_producto_compra,iva_producto_compra',
            "condicion": 'cod_compra_cabecera = ' + codigo
        }
    })
    .done(function(json) {
        if (json.operacion === "false" || json.length === 0) {
            console.log('Detalle no encontrado: ', json.ruc_proveedor);
        }else{
            $.each(json, function(i, obj){
                $('#detalleCompra').append(`
                    <tr>
                        <td hidden>${obj.cod_producto_compra}</td>
                        <td hidden>${obj.iva_producto_compra}</td>
                        <td>${obj.codigo_barras_producto}</td>
                        <td>${obj.descripcion_producto}</td>
                        <td>${formatoNumero((obj.cant_producto_compra).toFixed(2))}</td>
                        <td>${formatoNumero((obj.prec_producto_compra).toFixed(2))}</td>
                        <td>${formatoNumero((obj.cant_producto_compra * obj.prec_producto_compra).toFixed(2))}</td>
                    </tr>
                `);
            });
            calcularTotal();
        }
    })
    .fail(function (jqXHR, textStatus, errorThrown) {
        console.log("Error!. Depurando, respuesta del servidor: \n\n" + jqXHR.responseText);
        toastr.error("Hubo un error al comunicarse con el servidor...", "Atención:");
    });
}

const guardarCompra = async (event) => {
    event.preventDefault(); 
    let codigo = await obtenerMaxCodigo('compras_cabecera', 'cod_compra_cabecera');
    let fecha = $('#fecha').val();
    let codProveedor = $('#codProveedor').val();
    let nombre = $('#nombre').val();
    let condicion = $('#condicion').val();
    let factura = $('#factura').val();
    let timbrado = $('#timbrado').val();
    let total = $('#totalCompra').val();

    // Validarilas entradas
    if (!fecha) {
        $('#fecha').focus();
        return toastr.error("Debes ingresar la fecha.", "Atención:");
    }
    if (!esFechaValida(fecha)) {
        $('#fecha').focus();
        return toastr.error("La fecha no puede ser superior a la fecha actual", "Atención:");
    }
    if (!nombre) {
        $('#ruc').focus();
        return toastr.error("Debes ingresar el RUC correcto", "Atención:");
    }
    if (!factura) {
        $('#factura').focus();
        return toastr.error("Debes ingresar el numero de Factura.", "Atención:");
    }
    if (!timbrado) {
        $('#timbrado').focus();
        return toastr.error("Debes ingresar el numero de Timbrado.", "Atención:");
    }
    if (!total || total == 0) {
        return toastr.error("Debes Cargar almenos un producto.", "Atención:");
    }
    if(condicion === 'CREDITO'){
        return compraCredito(total);
    }
    if(await verificarNumFactura(codProveedor, factura) == true){
        return toastr.error("Este numero de comprobante del proveedor " + nombre +" ya esta cargada", "Atención:");
    }
    
    var detalle = combertirDetalle(codigo);

    // Si todas las validaciones son correctas se guarda la transaccion
    let detalleCabecera = `${codigo}%777%${condicion}%777%${codProveedor}%777%${fecha}%777%${timbrado}%777%${factura}%777%ACTIVO`;
    $.ajax({
        type: 'POST',
        url: "../../servicios/BaseDatos.php",
        data: {
            "concepto": 'guardarTransaccion',
            "tablas": "compras_cabecera,compras_detalle",
            "campos": "cod_compra_cabecera," +
                    "condicion_compra," +
                    "cod_proveedor," +
                    "fecha_comprobante," +
                    "timbrado_compra," +
                    "num_comprobante_compra," +
                    "estado_compra" +
                    "|;" +
                    "cod_compra_cabecera," +
                    "cod_producto_compra," +
                    "cant_producto_compra," +
                    "prec_producto_compra," +
                    "iva_producto_compra",
            "valores": `${detalleCabecera}%999%${detalle}`
        },
        success: function(json) {
            var respuesta = json.operacion;
            if (respuesta === "true") {       
                let registros = obtenerDetalleComoArray();

                registros.forEach(function(registros) {
                    actualizarStock(registros.codigo, registros.cantidad);
                });

                toastr["success"]("Transaccion Guardada");
                nuevo();
                mostrarCompra(codigo);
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
async function guardarCompraCredito(event) {
    event.preventDefault(); 
    let codigo = await obtenerMaxCodigo('compras_cabecera', 'cod_compra_cabecera');
    let fecha = $('#fecha').val();
    let codProveedor = $('#codProveedor').val();
    let condicion = $('#condicion').val();
    let factura = $('#factura').val();
    let timbrado = $('#timbrado').val();

    if(parseFloat($('#montoCredito').val().replace(/\./g, '')) !== parseFloat($('#montoCuotas').val().replace(/\./g, ''))){
        return toastr.error('El monto de credito y el total de las cuotas deben ser iguales!!!', 'Atención');
    }
    $('#modal-cuotas').modal('hide');

    var detalle = combertirDetalle();
    var detalleCuota = combertirDetalleCuota();
    // Si todas las validaciones son correctas se guarda la transaccion
    let detalleCabecera = `${codigo}%777%${condicion}%777%${codProveedor}%777%${fecha}%777%${timbrado}%777%${factura}%777%ACTIVO`;
    $.ajax({
        type: 'POST',
        url: "../../servicios/BaseDatos.php",
        data: {
            "concepto": 'guardarTransaccion',
            "tablas": "compras_cabecera,compras_detalle,cuotas_credito_proveedor",
            "campos": "cod_compra_cabecera," +
                    "condicion_compra," +
                    "cod_proveedor," +
                    "fecha_comprobante," +
                    "timbrado_compra," +
                    "num_comprobante_compra," +
                    "estado_compra" +
                    "|;" +
                    "cod_compra_cabecera," +
                    "cod_producto_compra," +
                    "cant_producto_compra," +
                    "prec_producto_compra," +
                    "iva_producto_compra" + 
                    "|;" +
                    "cod_compra_cabecera," +
                    "numero_cuota," +
                    "importe_cuota," +
                    "vencimiento_cuota," +
                    "estado_cuota",
            "valores": `${detalleCabecera}%999%${detalle}%999%${detalleCuota}`
        },
        success: function(json) {
            var respuesta = json.operacion;
            if (respuesta === "true") {       
                let registros = obtenerDetalleComoArray();

                registros.forEach(function(registros) {
                    actualizarStock(registros.codigo, registros.cantidad);
                });

                toastr["success"]("Transaccion Guardada");
                nuevo();
                mostrarCompra(codigo);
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

function verificarNumFactura(codProveedor, factura) {
    return new Promise((resolve, reject) => {
        $.ajax({
            type: 'POST',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'obtener',
                "tabla": 'compras_cabecera',
                "campos": 'cod_compra_cabecera',
                "condicion": 'cod_proveedor = ' + codProveedor + ' AND num_comprobante_compra = "' + factura + '" AND estado_compra = "ACTIVO"'
            }
        })
        .done(function(json) {
            $.each(json, function(i, obj){
                resolve(true);
            })
            resolve(false);
        })
        .fail(function(jqXHR, textStatus, errorThrown) {
            console.log("Verificar obtension de registro Error. Respuesta del servidor: \n\n" + jqXHR.responseText);
            toastr.error("Hubo un error al comunicarse con el servidor...", "Atención:");
            reject(false);
        });
    });
}

function esFechaValida(fecha) {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(fecha)) {
        return false; 
    }

    const [anio, mes, dia] = fecha.split('-').map(Number);
    const fechaIngresada = new Date(anio, mes - 1, dia); 

    // Obtener la fecha actual
    const fechaActual = new Date();

    // Verificar si la fecha ingresada es válida y no es mayor a la actual
    return fechaIngresada <= fechaActual && fechaIngresada.getDate() === dia && fechaIngresada.getMonth() === (mes - 1) && fechaIngresada.getFullYear() === anio;
}

function compraCredito(total){    
    habilitarCamposCuotas(true);
    const tabla = document.getElementById("tabla-cuotas").getElementsByTagName('tbody')[0];
    tabla.innerHTML = ""; // Vaciar el contenido del <tbody>
    $('#modal-cuotas').modal('show');
    $('#montoCredito').val(total);
}

const eliminarRegistro = async () => {
    var registros = obtenerDetalleComoArray();
    var existencia = [];

    for (let registro of registros) {
        existencia.push(await obtenerRegistro('productos', 'existencia_producto', 'cod_producto = ' + registro.codigo));
    }
    Swal.fire({
        title: "Anular Compra?",
        text: "No se puede revertir!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Si",
        cancelButtonText: "No"
    }).then((result) => {
        if (result.isConfirmed) {
            // console.log('anular compra');
            $.ajax({
                type: 'POST',
                url: "../../servicios/BaseDatos.php",
                data: {
                    "concepto": 'modificar',
                    "tabla": 'compras_cabecera',
                    "campos": 'estado_compra',
                    "valores": 'INACTIVO',
                    "condicion": 'cod_compra_cabecera = ' + $('#codigo').val()
                },
                success: function (json) {
                    registros.forEach(function (registros, index){
                        actualizarStock(registros.codigo, (parseFloat(registros.cantidad) * -1));
                    })
                    toastr["success"]("Compra Anulada");
                    nuevo();
                },
                error: function(xhr, status, error){
                    console.log("Error!. Depurando, respuesta del servidor: \n\n" + xhr.responseText);
                    toastr["error"]("Hubo un error al comunicarse con el servidor...", "Atención:")
                }
            })
        }
    })
}

function combertirDetalle(codigo){   
    var registros = obtenerDetalleComoArray();

    var cadena = [];
    registros.forEach(function(registros) {
        cadena.push(`${codigo}%777%${registros.codigo}%777%${registros.cantidad}%777%${registros.precio}%777%${registros.iva}`);
    });
    
    // Une los elementos del array con "|;" y asigna el resultado a una variable
    var resultado = cadena.join('%888%');
    
    // Muestra el resultado
    return resultado;
}

function obtenerDetalleComoArray(){
    var table = $('#tabla');
    productos = [];
    var numeroFilas = table.find('tr').length - 1; // Resta 1 si hay un encabezado
    for (let x = 1; x <= numeroFilas; x++) {
        var nuevo = {
            codigo: table.find('tr').eq(x).find('td').eq(0).text(),
            iva: table.find('tr').eq(x).find('td').eq(1).text(),
            codBarras: table.find('tr').eq(x).find('td').eq(2).text(),
            nombre: table.find('tr').eq(x).find('td').eq(3).text(),
            cantidad: table.find('tr').eq(x).find('td').eq(4).text().replace(/\./g, ''),
            precio: table.find('tr').eq(x).find('td').eq(5).text().replace(/\./g, ''),
            total: table.find('tr').eq(x).find('td').eq(6).text().replace(/\./g, '')
        };
        productos.push(nuevo);
    }
    return productos;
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

    $('#detalleCompra').append(`
        <tr>
            <td hidden>${codigoProducto}</td>
            <td hidden>${ivaProducto}</td>
            <td>${codigoBarras}</td>
            <td>${nombreProducto}</td>
            <td>${formatoNumero(parseFloat(cantidad))}</td>
            <td>${formatoNumero(parseFloat(precioUnitario))}</td>
            <td>${formatoNumero(subtotal)}</td>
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

    
    $('#detalleCompra tr').each(function () {
        const iva = $(this).find('td:nth-child(2)').text();
        const subtotal = parseFloat($(this).find('td:nth-child(7)').text().replace(/\./g, ''));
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
    $('#totalCompra').val(formatoNumero(total));
}

function updateSubtotal() {
    const cantidad = parseFloat($('#cantidad').val()) || 0;
    // Reemplazar puntos por comas en el precio unitario antes de convertir a número
    const precioUnitario = parseFloat($('#precioUnitario').val().replace(/\./g, '')) || 0;
    const subtotal = (cantidad * precioUnitario);
    $('#subtotal').val(formatoNumero(subtotal));
}







function soloRuc(e){
  let key = window.Event ? e.which : e.keyCode;
  let array = e.target.value.split('-');
  var verificador;
  if(e.target.value.search("-") > -1){
    verificador = array[1].split('');
    if(verificador.length >= 1){
      return false;
    }
  }

  if(key == 45){
    if(e.target.value.search("-") > -1){      
      return false;
    }
  }

  return (key >= 48 && key <= 57 || key==8 || key==45); // EL numero 8 es una tecla especial para borrar "BackSpace" el 48 y 57 ees que acepte solo numericos positivos
}



function validarFormatoFactura() {
    let factura = $('#factura').val();
    const pattern = /^[0-9]{3}-[0-9]{3}-[0-9]{7}$/;
  
    if(factura){
        // Prueba si la cadena coincide con el patrón
        if(!pattern.test(factura)){
            $('#factura').focus();
            toastr.info('El formato del número de factura es incorrecta', 'informacion');
        }
    }
}
function verificarDuplicidad(tabla, campo, valor, campo_codigo, codigo) {
    // console.log('verificando duplicidad');
    return new Promise((resolve, reject) => {
        $.ajax({
            type: 'POST',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'verificarDuplicidad',
                "tabla": tabla,
                "campo": campo,
                "valor": valor,
                "campo_codigo": campo_codigo,
                "codigo": codigo
            }
        })
        .done(function(json) {
            if (json.resultado != null) {
                resolve(true);
            } else {
                resolve(false);
            }
        })
        .fail(function(jqXHR, textStatus, errorThrown) {
            console.log("Verificar duplicidad Error. Respuesta del servidor: \n\n" + jqXHR.responseText);
            toastr.error("Hubo un error al comunicarse con el servidor...", "Atención:");
            reject(false);
        });
    });
}

var dataTableProveedores;
var dataTableProductos;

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
function cargarGrillaProductos() {
    if ($.fn.dataTable.isDataTable('#productos-grid')) {
        dataTableProductos.destroy();
    }
    dataTableProductos = $('#productos-grid').DataTable({
        pageLength: 10,
        lengthChange: false,
        "language": {
            "url": "../../js/datatables_es.json"
        },
        info: false,
        pagingType: "full_numbers",
        "processing": true,
        "serverSide": true,
        "ajax": {
            url: "../../servicios/BaseDatos.php",
            type: "post",
            data: {
                "concepto": 'cargarGrilla3',
                "tabla": 'productos',
                "condicion": 'estado_producto = "ACTIVO" AND tipo_producto != "LABORATORIO" AND tipo_producto != "HONORARIO" AND tipo_producto != "ESTUDIO"',
                "campos": "cod_producto,descripcion_producto,tipo_producto,precio_unitario_producto"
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
                    return `<button type="button" class="btn btn-info btn-sm" onclick="buscarProducto('cod_producto = ${row.cod_producto}'), $('#modal-productos').modal('hide')"><i class="bi bi-hand-index"></i></button>`;
                },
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
    console.log("🚀 ~ buscarProveedor ~ proveedor:", proveedor);
    if(proveedor.length > 0){
        $('#codProveedor').val(proveedor[0].cod_proveedor);
        $('#ruc').val(proveedor[0].ruc_proveedor);
        $('#nombre').val(proveedor[0].nombre_proveedor);
    }else{
        $('#codProveedor').val('');
        $('#nombre').val('');
        if($('#ruc').val()){
            toastr.info("No se encontro al proveedor", "Información:");  
        }
    }
}
async function buscarProducto(codicion){
    console.log("🚀 ~ buscarProducto ~ codicion:", codicion)
    
    var producto = await obtenerRegistro2(`productos`, `cod_producto,codigo_barras_producto,descripcion_producto,tipo_iva_producto`, `${codicion} AND estado_producto = 'ACTIVO' AND tipo_producto != "LABORATORIO" AND tipo_producto != "HONORARIO" AND tipo_producto != "ESTUDIO"`);
    if(producto.length > 0){
        $('#codigoProducto').val(producto[0].cod_producto);
        $('#codigoBarras').val(producto[0].codigo_barras_producto);
        $('#nombreProducto').val(producto[0].descripcion_producto);
        $('#ivaProducto').val(producto[0].tipo_iva_producto);
        $('#cantidad').focus();
    }else{
        $('#codigoProducto').val('');
        $('#ivaProducto').val('');
        $('#codigoBarras').val('');
        $('#nombreProducto').val('');
        toastr["error"]("No se encontró el Producto...", "Atención:");
    }
}















function generarCuotas(event) {
    event.preventDefault();
    let cuotas = $('#cuotas').val();
    let plazo = $('#plazo').val();
    let fechaInicio = '01-05-2025';
    let total = $('#montoCredito').val().replace(/\./g, '');
    

    if(!cuotas){
        toastr['info']('Ingresa las cuotas', 'informacion');
        return false;
    }
    if(!plazo){
        toastr['info']('Ingresa las cuotas', 'informacion');
        return false;
    }

    // Limpiar tabla
    const tabla = document.getElementById("tabla-cuotas").getElementsByTagName('tbody')[0];
    tabla.innerHTML = ""; // Vaciar el contenido del <tbody>

    const montoCuota = (total / cuotas);
    const cuotasC = [];

    for (let x = 0; x < cuotas; x++) {
        const vencimiento = calcularVencimientos(x + 1, plazo, fechaInicio);

        $('#cuotas-body').append(`
            <tr onclick="openEditModal(${x})">
                <td>${x+1}</td>
                <td>${formatoNumero(montoCuota)}</td>
                <td>${vencimiento}</td>
                <td>ACTIVO</td>
            </tr>
        `);
        let nuevo = {
            numero: x+1,
            importe: montoCuota,
            vencimiento: vencimiento,
            estado: "ACTIVO" 
        }
        cuotasC.push(nuevo);
    }
    cuotasInterno = cuotasC;
    calcularTotalCuotas();
    calcularSaldoRestante();
}
function calcularSaldoRestante() {
    let cuotas = cuotasInterno;
    let total = 0;
    cuotas.forEach( function (cuotas){
        if(cuotas.estado === 'ACTIVO'){
            total+= parseFloat(cuotas.importe);
        }
    })

    // Mostrar con dos decimales
    $('#saldoRestante').val(formatoNumero(total.toFixed(2)));
}
function calcularTotalCuotas() {
    let cuotas = cuotasInterno;
    let total = 0;
    cuotas.forEach( function (cuotas){
            total+= parseFloat(cuotas.importe);
    })

    // Mostrar con dos decimales
    $('#montoCuotas').val(formatoNumero(total.toFixed(2)));
}
function calcularVencimientos(cuotas, plazo, fechaInicioStr) {    

    // Convertir fecha en formato "dd-MM-yyyy" a objeto Date
    const [dia, mes, anio] = fechaInicioStr.split("-").map(Number);
    const fechaInicio = new Date(anio, mes - 1, dia); // mes - 1 porque los meses en JS van de 0 a 11

    switch (plazo) {
        case "SEMANAL":
            fechaInicio.setDate(fechaInicio.getDate() + (cuotas * 7));
            break;
        case "QUINCENAL":
            fechaInicio.setDate(fechaInicio.getDate() + (cuotas * 14));
            break;
        case "MENSUAL":
            fechaInicio.setMonth(fechaInicio.getMonth() + cuotas);
            break;
        default:
            console.warn("Plazo no válido");
            return "-1";
    }

    // Formatear la fecha resultante en "dd-MM-yyyy"
    const diaV = String(fechaInicio.getDate()).padStart(2, '0');
    const mesV = String(fechaInicio.getMonth() + 1).padStart(2, '0');
    const anioV = fechaInicio.getFullYear();

    const fechaFinal = `${diaV}-${mesV}-${anioV}`;
    return fechaFinal;
}
function openEditModal(index) {
    const cuotas = cuotasInterno[index];
    
    if(document.getElementById('tituloCuotas').textContent !== 'Generar Cuotas'){
        return false;
    }
    if(cuotas.estado !== 'ACTIVO'){
        return toastr.info('No puedes editar una cuota que ya fue pagada', 'informacion');
    }

    $('#editNumero').val(cuotas.numero);
    $('#editImporte').val(formatoNumero(cuotas.importe));
    const [d, m, y] = cuotas.vencimiento.split("-");
    $('#editVencimiento').val(`${y}-${m}-${d}`);

    $('#modalEditarCuota').modal('show');
}
function saveEdit(){
    let index = parseInt($('#editNumero').val()) - 1;
    let nuevoImporte = parseFloat($('#editImporte').val().replace(/\./g, ''));
    let fechaISO = $('#editVencimiento').val();

    if (!fechaISO) return;

    const [y, m, d] = fechaISO.split("-");
    const nuevaFecha = `${d}-${m}-${y}`; // dd‑MM‑yyyy

    // actualizar array
    cuotasInterno[index].importe = nuevoImporte;
    cuotasInterno[index].vencimiento = nuevaFecha;

    actualizarTabla(); 
    $('#modalEditarCuota').modal('hide');
}
function actualizarTabla() {
    // Limpiar tabla
    const tabla = document.getElementById("tabla-cuotas").getElementsByTagName('tbody')[0];
    tabla.innerHTML = ""; 


    cuotasInterno.forEach((cuotasInterno, index) => {
        $('#cuotas-body').append(`
            <tr onclick="openEditModal(${index})">
                <td>${cuotasInterno.numero}</td>
                <td>${formatoNumero(cuotasInterno.importe)}</td>
                <td>${cuotasInterno.vencimiento}</td>
                <td>${cuotasInterno.estado}</td>
            </tr>
        `);
    });  
    calcularTotalCuotas();
}
function combertirDetalleCuota(){
    var codCompra = $('#codTemporal').val();
    let detalleCuotas = [];
    cuotasInterno.forEach(function (cuotasInterno){
        detalleCuotas.push(`${codCompra}%777%${cuotasInterno.numero}%777%${cuotasInterno.importe}%777%${convertirFechaA_YYYY_MM_DD(cuotasInterno.vencimiento)}%777%${cuotasInterno.estado}`);
    });
    var resultado = detalleCuotas.join('%888%');
    
    // Muestra el resultado
    return resultado;
}
function convertirFechaA_DD_MM_YYYY(fecha) {
    const partes = fecha.split('-');
    if (partes.length !== 3) {
        throw new Error('Formato de fecha inválido. Debe ser yyyy-mm-dd');
    }
    const [anio, mes, dia] = partes;
    return `${dia}-${mes}-${anio}`;
}
function convertirFechaA_YYYY_MM_DD(fecha) {
    const partes = fecha.split('-');
    if (partes.length !== 3) {
        throw new Error('Formato de fecha inválido. Debe ser dd-mm-yyyy');
    }
    const [dia, mes, anio] = partes;
    return `${anio}-${mes}-${dia}`;
}
function verCuota(){
    let codigo = $('#codigo').val();

    $.ajax({
        type: 'POST',
        url: "../../servicios/BaseDatos.php",
        data: {
            "concepto": 'obtener',
            "tabla": 'cuotas_credito_proveedor',
            "campos": 'numero_cuota,importe_cuota,vencimiento_cuota,estado_cuota',
            "condicion": 'cod_compra_cabecera = ' + codigo
        }
    })
    .done(function(json) {
        // Limpiar tabla
        const tabla = document.getElementById("tabla-cuotas").getElementsByTagName('tbody')[0];
        tabla.innerHTML = ""; // Vaciar el contenido del <tbody>
        const cuotasC = [];
        $.each(json, function(i, obj){
            $('#cuotas-body').append(`
                <tr onclick="openEditModal(${i})">
                    <td>${obj.numero_cuota}</td>
                    <td>${formatoNumero(obj.importe_cuota)}</td>
                    <td>${convertirFechaA_DD_MM_YYYY(obj.vencimiento_cuota)}</td>
                    <td>${obj.estado_cuota}</td>
                </tr>
            `);
            let nuevo = {
                numero: obj.numero_cuota,
                importe: obj.importe_cuota,
                vencimiento: convertirFechaA_DD_MM_YYYY(obj.vencimiento_cuota),
                estado: obj.estado_cuota 
            }
            cuotasC.push(nuevo);
        })
        cuotasInterno = cuotasC;
        habilitarCamposCuotas(false);
        $('#montoCredito').val($('#totalCompra').val());
        $('#modal-cuotas').modal('show');
        calcularSaldoRestante();
        calcularTotalCuotas();

    })
    .fail(function(jqXHR, textStatus, errorThrown) {
        console.log("Verificar obtension de registro Error. Respuesta del servidor: \n\n" + jqXHR.responseText);
        toastr.error("Hubo un error al comunicarse con el servidor...", "Atención:");
    });


}
function habilitarCamposCuotas(accion){
    $('#contenedor-generar-cuota').prop('hidden', !accion);
    $('#contenedor-botones-cuotas').prop('hidden', !accion);
    if(accion){
        document.getElementById('tituloCuotas').textContent = 'Generar Cuotas';
    }else{
        document.getElementById('tituloCuotas').textContent = 'Mostrando Cuotas';
    }
}