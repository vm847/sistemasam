var productos = [];
var filasTipoValor = 0;
var cuotasInterno = [];
var rol;

$(document).ready(function () {
    if(!verificarSesion()){
        return false;
    }
    if(verificarRol()){
        eventos();
        if(sessionStorage.cod_venta){
            nuevo();
            mostrarVenta(sessionStorage.cod_venta);
            delete sessionStorage.cod_venta;
        }else{
            if(sessionStorage.rol != 'ADMINISTRADOR' && sessionStorage.rol != 'SECRETARIO'){
                $('#informe').remove();
                $('#anular').remove();
            }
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
            if(elementoConFoco == 'codPaciente'){
                $('#modal-pacientes').modal('show');
                cargarGrillaPacientes();
            }
            if(elementoConFoco == 'codigoBarras'){
                // $('#modal-productos').modal('show');
                // cargarGrillaProductos();            
            }

        }
    });
    $(document).on('change', '.form-check-input', function() {
        sumarTotalesServicios();
    });
    $('#codPaciente').on('focusout', function (event) {
        buscarPaciente();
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
        navegarVenta(1);
    });
    $('#anterior').on('click', function () {
        navegarVenta(-1);
    });
    $('#informe').on('click', function () {
        location.href = '../informes/informe_ventas.html';
        sessionStorage.direccion = '../ventas/ventas.html';
    });
    $('#deudas').on('click', function () {
        location.href = '../informes/informe_deudas.html';
        sessionStorage.direccion = '../ventas/ventas.html';
    });
    $('#cmdeliminar').on('click', function () {
        eliminarRegistro();
    });
    $('#imprimir').on('click', function () {
        imprimirFactura();
    });
    $('#ver_metodo_pago').on('click', function () {
        mostrarMetodoPago();
    });
    $('#agregar').on('click', function () {
        agregarProducto(event);
    });
    $('#guardarVenta').on('click', function () {
        tipoDeValor(event);
    });
    $('#obtener_detalle').on('click', function () {
        cargarGrillaServicios();
    });
    $('#confirmar-servicios').on('click', function () {
        confirmarServicios();
    });
    $('#marcar-servicios').on('click', function () {
        $('#detalleServicios').find('input[type="checkbox"]').prop('checked', true).trigger('change');
    });

    $('#desmarcar-servicios').on('click', function () {
        $('#detalleServicios').find('input[type="checkbox"]').prop('checked', false).trigger('change');
    });
    $('#cerrar-modal-servicios').on('click', function () {
        $('#modal-obtener').modal('hide');
    });
}

function obtenerNumCaja(){
    return new Promise((resolve, reject) => {
        $.ajax({
            type: 'POST',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'obtener',
                "tabla": 'cajas JOIN usuarios ON cod_usuario_caja = cod_usuario',
                "campos": 'cod_caja',
                "condicion": "fecha_cierre = '0000-00-00 00:00:00' AND usuario = '" + sessionStorage.usuarionombre + "'"
            }
        })
        .done(function(json) {
            $.each(json, function(i, obj){
                $('#caja').val(obj.cod_caja);
            })
            if(!$('#caja').val()){
                $("#seguridad").prop('hidden', false);
                $("#principal").prop('hidden', true);
                timer(
                    8000, // milliseconds
                    function(timeleft) { // called every step to update the visible countdown
                        $("#segundos").html("En " + timeleft + " segundos será redirigido...");
                        document.getElementById('mensaje-seguridad').textContent = 'No cuenta con una habilitacion de caja!!!';
                    },
                    function() { // what to do after
                        location.href = '../../menu.html';
                    }
                );
            }
        })
        .fail(function(jqXHR, textStatus, errorThrown) {
            console.log("Error al obtener en numero de caja. Respuesta del servidor: \n\n" + jqXHR.responseText);
            toastr.error("Hubo un error al comunicarse con el servidor...", "Atención:");
            reject(false);
        });
    });
}

const nuevo = async ( ) =>{
    habilitarCampos(true);
    limpiarCampos();
    obtenerNumCaja();
    $('#fecha').val(obtenerFechaActual());
    $('#codTemporal').val(await obtenerMaxCodigo('ventas_cabecera','cod_venta'));
    $('#factura').val(formatearNumFactura(await obtenerNumFactura()));
    $('#codPaciente').focus();
}

function sePresionoEnter(){
    let elementoConFoco = document.activeElement.id;
    // console.log(elementoConFoco);
    if(elementoConFoco){
        switch (elementoConFoco) {
            case 'codPaciente': $('#ruc').focus();break;
            case 'ruc': $('#nombre').focus();break;
            case 'nombre': $('#obtener_detalle').focus();break;
            default:break;
        }
    }
}

const navegarVenta = async (valor) => {
    let codActual = $('#codigo').val(); // Obtiene el código actual
    let codigo;
    let codMayor = $('#codTemporal').val() - 1;

    if (codActual !== "") { // Si codActual no está vacío
        codigo = parseInt(codActual) + valor; // Suma o resta según el valor
        if (codigo >= 1 && codigo <= codMayor) { // Asegúrate de que el código esté dentro del rango
            console.log(codigo);

            if(await verificarVenta(codigo)){
                mostrarVenta(codigo); // Muestra la compra correspondiente
            }else{
                if(valor < 0){
                    navegarVenta(valor - 1);
                }else{
                    navegarVenta(valor + 1);
                }
            }


        }
    } else { // Si codActual está vacío
        if (valor < 0 && codMayor >= 1) {
            codigo = parseInt($('#codTemporal').val()) + valor; // Muestra el último registro guardado
            if(codigo >= 0 && codigo <= codMayor){
                if(await verificarVenta(codigo)){
                    mostrarVenta(codigo); // Muestra la compra correspondiente
                    console.log("🚀 ~ navegarVenta ~ mostrarVenta:", mostrarVenta)
                }else{
                    navegarVenta(valor - 1);
                }
            }
        } else if (valor > 0 && codMayor >= 1) {
            codigo = $('#codTemporal').val() - valor; // Muestra el último registro guardado
            if(codigo >= 0 && codigo <= codMayor){
                if(await verificarVenta(codigo)){
                    mostrarVenta(codigo); // Muestra la compra correspondiente
                }else{
                    if((valor - 1) <= codMayor){
                        navegarVenta(valor + 1);
                    }
                }
            }
        }
    }
}

function verificarVenta(codigo) {
    return new Promise((resolve, reject) => {
        $.ajax({
            type: 'POST',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'obtener',
                "tabla": 'ventas_cabecera',
                "campos": 'estado_venta',
                "condicion": 'cod_venta = ' + codigo
            }
        })
        .done(function(json) {
            if (json.operacion === "false" || json.length === 0) {
                resolve(false); // Resuelve con false si no se encuentra la compra
            } else {
                let estado = false;
                $.each(json, function(i, obj) {
                    if (obj.estado_venta === "ACTIVO") {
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

const mostrarVenta = async (codigo) =>{
    habilitarCampos(false);
    $('#totales')[0].reset();
    const tabla = document.getElementById("tabla").getElementsByTagName('tbody')[0];
    tabla.innerHTML = "";
    await obtenerDatos(codigo);
}

function habilitarCampos(accion){
    $('#guardarVenta').prop('disabled', !accion);
    if(sessionStorage.rol == 'ADMINISTRADOR'){
        $('#anular').prop('hidden', accion);
    }else{
        $('#anular').prop('hidden', true);
    }
    $('#imprimir').prop('hidden', accion);
    $('#ver_metodo_pago').prop('hidden', accion);
    $('#codPaciente').prop('disabled', !accion);
    $('#btnBuscarPaciente').prop('disabled', !accion);
    $('#ruc').prop('disabled', !accion);
    $('#nombre').prop('disabled', !accion);
    $('#colAcciones').prop('hidden', !accion);
    if(sessionStorage.rol === 'ADMINISTRADOR'){
        $('#factura').prop('readonly', !accion);
    }
}

function limpiarCampos(){
    $('#formVenta')[0].reset();
    $('#totales')[0].reset();
    const tabla = document.getElementById("tabla").getElementsByTagName('tbody')[0];
    tabla.innerHTML = ""; // Vaciar el contenido del <tbody>

}

const obtenerDatos = async(codigo) =>{
    //obtenen priero los datos de la cabecera
    $.ajax({
        type: 'POST',
        url: "../../servicios/BaseDatos.php",
        data: {
            "concepto": 'obtener',
            "tabla": 'ventas_cabecera JOIN pacientes  ON cod_paciente_venta = cod_paciente',
            "campos": 
                'cod_venta,'+
                'fecha_venta,'+
                'cod_paciente_venta,'+
                'nombre_paciente,'+
                'apellido_paciente,'+
                'ruc_paciente_venta,'+
                'nombre_paciente_venta,'+
                'num_factura,'+
                'num_timbrado',
            "condicion": 'cod_venta = ' + codigo + ''
        }
    })
    .done(function(json) {
        if (json.operacion === "false" || json.length === 0) {
            console.log('Compra no encontrado: ', json.ruc_proveedor);
        }else{
            $.each(json, function(i, obj){
                $('#codigo').val(obj.cod_venta);
                $('#fecha').val(obj.fecha_venta);
                $('#codPaciente').val(obj.cod_paciente_venta);
                $('#nombrePaciente').val(obj.apellido_paciente + ', ' + obj.nombre_paciente);
                $('#ruc').val(obj.ruc_paciente_venta);
                $('#nombre').val(obj.nombre_paciente_venta);
                $('#factura').val(formatearNumFactura(obj.num_factura));
                $('#timbrado').val(obj.num_timbrado);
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
                // console.log('objeto ' + obj[campo] + ' tabla ' + tabla + ' campos ' + campo + ' condicion ' + condicion);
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
            "concepto": 'obtenerDetalleVentas',
            "codigo": codigo
        }
    })
    .done(function(json) {
        if (json.operacion === "false" || json.length === 0) {
            console.log('Detalle no encontrado: ', json.ruc_proveedor);
        }else{
            $.each(json, function(i, obj){
                $('#detalleVenta').append(`
                    <tr>
                        <td hidden>${obj.tabla}</td>
                        <td hidden>${obj.iva}</td>
                        <td>${obj.cod_venta}</td>
                        <td>${obj.descripcion}</td>
                        <td>${formatoNumero((obj.cantidad))}</td>
                        <td>${formatoNumero((obj.precio))}</td>
                        <td>${formatoNumero((obj.total))}</td>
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

const tipoDeValor = async (event) =>{
    event.preventDefault(); 

    if (!$('#codPaciente').val()) {
        $('#codPaciente').focus();
        return toastr.error("Debes seleccionar al paciente.", "Atención:");
    }
    if (!$('#ruc').val()) {
        $('#ruc').focus();
        return toastr.error("Debes ingresar el RUC.", "Atención:");
    }
    if (!$('#nombre').val()) {
        $('#nombre').focus();
        return toastr.error("Debes ingresar la razon social.", "Atención:");
    }
    if($('#factura').val().length < 15){
        toastr.error('El formato del numero de factura es incorrecta!!!', 'Atención');
        return false;
    }
    if (!$('#totalVenta').val() || $('#totalVenta').val() == 0) {
        return toastr.error("Debes insertar el detalle.", "Atención:");
    }

    $('#tabla_tipo_valor tbody').empty(); 
    filasTipoValor = 0;
    añadirFilaTipoValor();
    $('#btnAnadirTipoValor').prop('disabled', false);
    $('#btnGuardarTipoValor').prop('disabled', false);
    $('#tipoValorMonto_0').val($('#totalVenta').val());
    $('#tatalVenta2').val($('#totalVenta').val());
    $('#metodo-pago').modal('show');
}

function añadirFilaTipoValor(){
    if(filasTipoValor < 5){

        $('#tabla_tipo_valor_body').append(`
            <tr class="centered border" id="filaTipoValor_${filasTipoValor}">
                <td class="text-center">
                    <select class="form-control" name="" id="selecTipoValor_${filasTipoValor}">
                        <option value="EFECTIVO">EFECTIVO</option>
                        <option value="TARJETA DEBITO">TARJETA DEBITO</option>
                        <option value="TARJETA CREDITO">TARJETA CREDITO</option>
                        <option value="CHEQUE">CHEQUE</option>
                        <option value="TRANSFERENCIA">TRANSFERENCIA</option>
                        <option value="PAGO QR">PAGO QR</option>
                    </select>
                </td>
                <td class="text-end">
                    <input class="form-control text-end" oninput="formatearMilesOnInput(this)" type="text" id="tipoValorMonto_${filasTipoValor}">
                </td>
                <td class="text-center">
                    <button onclick="eliminarFilaTipoValor(${filasTipoValor})" class="btn btn-danger"><i class="bi bi-x-circle-fill"></i></button>
                </td>
            </tr>
        `);
        filasTipoValor ++;
    }else{
        Swal.fire({
            title: "No se pueden agregar mas filas!",
            text: "Solo se permiten 5 metodos de pago por venta",
            icon: "error",
            timer: 1500
        })
    }
}
function eliminarFilaTipoValor(id){
    var fila = document.getElementById('filaTipoValor_' + id);
    fila.remove();
    filasTipoValor--;
}

function calcularTotalTipoValor(){
    var table = $('#tabla_tipo_valor');
    var numeroFilas = table.find('tr').length - 1; // Resta 1 si hay un encabezado
    let total = 0;
    for (let x = 1; x <= numeroFilas; x++) {
        total += parseFloat(table.find('tr').eq(x).find('td').eq(1).find('input').val().replace(/\./g, ''));
    }
    return total;
}

async function mostrarMetodoPago() {
    $('#btnAnadirTipoValor').prop('disabled', true);
    $('#btnGuardarTipoValor').prop('disabled', true);
    $('#tatalVenta2').val($('#totalVenta').val());
    let metodoPago = await obtenerRegistro2('metodo_pago_venta', 'metodo_pago_venta,importe_metodo_pago_venta', 'cod_venta_metodo_pago = ' + $('#codigo').val());
    if(metodoPago.length > 0){
        $('#tabla_tipo_valor tbody').empty(); 
        for(mtp of metodoPago){
            $('#tabla_tipo_valor_body').append(`
                <tr class="centered border" disabled>
                    <td class="text-center">
                        <input class="form-control text-center" value="${mtp.metodo_pago_venta}"  type="text"  disabled>
                    </td>
                    <td class="text-end">
                        <input class="form-control text-end" value="${formatoNumero(mtp.importe_metodo_pago_venta)}"  type="text"  disabled>
                    </td>
                    <td class="text-center">
                        <button class="btn btn-danger"><i class="bi bi-x-circle-fill" disabled></i></button>
                    </td>
                </tr>
            `);
        }
    }
    // Abrir el modal de métodos de pago
    $('#metodo-pago').modal('show');
    console.log(metodoPago);
}




const guardarVenta = async (event) => {
    let codigo = await obtenerMaxCodigo('ventas_cabecera', 'cod_venta');
    let codPaciente = $('#codPaciente').val();
    let nombre = $('#nombre').val();
    let ruc = $('#ruc').val();
    let fecha = $('#fecha').val();
    let caja = $('#caja').val();
    let factura = '';
    if(sessionStorage. rol != 'ADMINISTRADOR'){
        factura = formatearNumFactura(await obtenerNumFactura());
        $('#factura').val(factura);
    }else{
        factura = $('#factura').val();
    }
    let timbrado = $('#timbrado').val();
    let total = $('#totalVenta').val();

    if(calcularTotalTipoValor() !== parseFloat(total.replace(/\./g,''))){
        toastr.error('El total de monto cobrado no es igual al total de la venta!!!', 'Atención');
        return false;
    }
    let numFacturaDisponible = await obtenerRegistro2('ventas_cabecera', 'num_factura', 'num_factura = ' + extraerNumero(factura) + ' AND estado_factura = "ACTIVO"');
    if( numFacturaDisponible.length > 0){
        toastr.error('El numero de factura ya se encuentra en uso!!!', 'Atención');
        return false;
    }
    let detalle = obtenerDetalleComoArray();
    let cobrado = false;
    for(dt of detalle){
        let cobradoConsulta = await obtenerRegistro2('consultas','cod_consulta','cod_consulta = ' + dt.codigo + ' AND movimiento_cobro IS NOT NULL');
        let cobradoPinterno = await obtenerRegistro2('procedimientos_internos','cod_procedimiento_interno','cod_procedimiento_interno = ' + dt.codigo + ' AND movimiento_cobro IS NOT NULL');
        if(cobradoConsulta.length > 0 || cobradoPinterno.length > 0){
            Swal.fire({
                icon: 'warning',
                title: 'El detalle ya fue facturado, actualiza la página',
                showConfirmButton: true
            });
            return false;
        }
        
    }

    let camposVentasCabecera = "cod_venta, cod_paciente_venta,nombre_paciente_venta,ruc_paciente_venta,fecha_venta,cod_caja_venta,num_timbrado,num_factura,total_venta"
    let detalleCabecera = `${codigo}%777%${codPaciente}%777%${nombre}%777%${ruc}%777%${fecha}%777%${caja}%777%${timbrado}%777%${extraerNumero(factura)}%777%${total.replace(/\./g,'')}`;
    let camposMetodoPago = "cod_venta_metodo_pago,metodo_pago_venta,importe_metodo_pago_venta"
    let camposConsulta = "cod_venta_cabecera,cod_consulta"
    let camposProcedimiento = "cod_venta_cabecera,cod_procedimiento_interno"
    
    var detalleMetodoPago= combertirDetalleTipoValor();
    var detalleProcedimientoInterno = combertirDetalleProcedimientoInterno(codigo);
    var detalleConsulta = combertirDetalleConsulta(codigo);

    let cadenaTablas = `ventas_cabecera,metodo_pago_venta`;
    let cadenaCampos = `${camposVentasCabecera}|;${camposMetodoPago}`;
    let cadenaValores = `${detalleCabecera}%999%${detalleMetodoPago}`;

    if(detalleConsulta){
        cadenaTablas += `,ventas_detalle_consultas`;
        cadenaCampos += `|;${camposConsulta}`;
        cadenaValores += `%999%${detalleConsulta}`;
    }
    if(detalleProcedimientoInterno){
        cadenaTablas += `,ventas_detalle_procedimiento_interno`;
        cadenaCampos += `|;${camposProcedimiento}`;
        cadenaValores += `%999%${detalleProcedimientoInterno}`;
    }

    // console.log('tablas   ' + cadenaTablas);
    // console.log('columnas' + cadenaCampos);
    console.log('valores' + cadenaValores);

    $.ajax({
        type: 'POST',
        url: "../../servicios/BaseDatos.php",
        data: {
            "concepto": 'guardarTransaccion',
            "tablas": cadenaTablas,
            "campos": cadenaCampos,
            "valores": cadenaValores
        },
        success: function(json) {
            var respuesta = json.operacion;
            if (respuesta === "true") {       
                let registros = obtenerDetalleComoArray();

                registros.forEach(function(registros){
                    $.ajax({
                        type: 'POST',
                        url: "../../servicios/BaseDatos.php",
                        data: {
                            "concepto": 'setMovimientoCobro',
                            "codigo":  registros.codigo,
                            "codigo_cobro": codigo
                        },
                        success: function(json){

                        },
                        error: function(xhr, status, arror){
                            toastr.error("No se pudo crear por un error, avise al Desarrollador del Sistema!...", "Atención:");
                            console.log("Error!. Depurando, respuesta del servidor: \n\n" + json.mensaje);
                        }
                    })
                })
                
                $('#metodo-pago').modal('hide');
                toastr["success"]("Transaccion Guardada");
                imprimirFactura();
                nuevo();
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
    var registros = obtenerDetalleComoArray();
    Swal.fire({
        title: "¿Anular Venta?",
        text: "Esta accion no se puede revertir!!!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Sí",
        cancelButtonText: "No"
    }).then((result) => {
        if (result.isConfirmed) {
            Swal.fire({
                title: "Anular Fisicamente?",
                text: "La factura fisica sera anulada",
                icon: "warning",
                showCancelButton: true,
                showDenyButton: true,
                showCancelButton: true,
                confirmButtonColor: "#3085d6",
                denyButtonColor: "#d33",
                cancelButtonColor: "#aaa",
                confirmButtonText: "Sí",
                denyButtonText: "No",
                cancelButtonText: "Cancelar"
            }).then((result) => {
                if (result.isConfirmed){
                    $.ajax({
                        type: 'POST',
                        url: "../../servicios/BaseDatos.php",
                        data: {
                            "concepto": 'modificar',
                            "tabla": 'ventas_cabecera',
                            "campos": 'estado_venta',
                            "valores": 'INACTIVO',
                            "condicion": 'cod_venta = ' + $('#codigo').val()
                        },
                        success: function (json) {
                            registros.forEach(function (registros, index){
                                $.ajax({
                                    type: 'POST',
                                    url: "../../servicios/BaseDatos.php",
                                    data: {
                                        "concepto": 'setMovimientoCobro',
                                        "codigo": registros.codigo,
                                        "codigo_cobro": 'NULL'
                                    },
                                    success: function (json) {
                                        
                                    },
                                    error: function (xhr, status, arror) {
                                        toastr.error("No se pudo crear por un error, avise al Desarrollador del Sistema!...", "Atención:");
                                        console.log("Error!. Depurando, respuesta del servidor: \n\n" + json.mensaje);
                                        return false;
                                    }
                                });
                            })
                            toastr["success"]("Venta Anulada");
                            nuevo();
                        },
                        error: function(xhr, status, error){
                            console.log("Error!. Depurando, respuesta del servidor: \n\n" + xhr.responseText);
                            toastr["error"]("Hubo un error al comunicarse con el servidor...", "Atención:")
                        }
                    })
                }else{
                    if(result.isDenied){
                        $.ajax({
                            type: 'POST',
                            url: "../../servicios/BaseDatos.php",
                            data: {
                                "concepto": 'modificar',
                                "tabla": 'ventas_cabecera',
                                "campos": 'estado_venta,estado_factura',
                                "valores": 'INACTIVO|;INACTIVO',
                                "condicion": 'cod_venta = ' + $('#codigo').val()
                            },
                            success: function (json) {
                                registros.forEach(function (registros, index){
                                    $.ajax({
                                        type: 'POST',
                                        url: "../../servicios/BaseDatos.php",
                                        data: {
                                            "concepto": 'setMovimientoCobro',
                                            "codigo": registros.codigo,
                                            "codigo_cobro": 'NULL'
                                        },
                                        success: function (json) {
                                            
                                        },
                                        error: function (xhr, status, arror) {
                                            toastr.error("No se pudo crear por un error, avise al Desarrollador del Sistema!...", "Atención:");
                                            console.log("Error!. Depurando, respuesta del servidor: \n\n" + json.mensaje);
                                            return false;
                                        }
                                    });
                                })
                                toastr["success"]("Venta Anulada");
                                nuevo();
                            },
                            error: function(xhr, status, error){
                                console.log("Error!. Depurando, respuesta del servidor: \n\n" + xhr.responseText);
                                toastr["error"]("Hubo un error al comunicarse con el servidor...", "Atención:")
                            }
                        })
                    }else{
                        
                    }
                }
            })
        }
    })
}
function imprimirFactura(){
    let cabecera = [];
    let detalle = [];

    var nuevo = {
        fecha: $('#fecha').val(),
        paciente: $('#nombrePaciente').val(),
        ruc: $('#ruc').val(),
        nombre: $('#nombre').val(),
        timbrado: $('#timbrado').val(),
        factura: $('#factura').val(),
        exentas: $('#exentas').val(),
        cinco: $('#iva5').val(),
        diez: $('#iva10').val(),
        totalIva: $('#totalIva').val(),
        total: $('#totalVenta').val(),
    };
    cabecera.push(nuevo);

    detalle = obtenerDetalleComoArray();
    sessionStorage.cabeceraFactura = JSON.stringify(cabecera);
    sessionStorage.detalleFactura = JSON.stringify(detalle);
    location.href = 'factura.html';
}

function verificarNumFactura(factura) {
    return new Promise((resolve, reject) => {
        $.ajax({
            type: 'POST',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'obtener',
                "tabla": 'ventas_cabecera',
                "campos": 'cod_venta',
                "condicion": 'num_factura = ' + extraerNumero(factura) + ' AND estado_factura = "ACTIVO"'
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






function combertirDetalleTipoValor(){  
    var table = $('#tabla_tipo_valor');
    tiposValor = [];
    var numeroFilas = table.find('tr').length - 1; // Resta 1 si hay un encabezado
    for (let x = 1; x <= numeroFilas; x++) {
        var nuevo = {
            tipoValor: table.find('tr').eq(x).find('td').eq(0).find('select').val(),
            importe: table.find('tr').eq(x).find('td').eq(1).find('input').val().replace(/\./g, '')
        };
        tiposValor.push(nuevo);
    }
    
    
    var codCompra = $('#codTemporal').val();

    var cadena = [];
    tiposValor.forEach(function(tiposValor) {
            cadena.push(`${codCompra}%777%${tiposValor.tipoValor}%777%${tiposValor.importe}`);
    });
    var resultado = cadena.join('%888%');
    return resultado;
}
function combertirDetalleProcedimientoInterno(codCabecera){ 
    var registros = obtenerDetalleComoArray();

    var cadena = [];
    registros.forEach(function(registros) {
        if(registros.tabla === 'ventas_detalle_procedimiento_interno'){
            cadena.push(`${codCabecera}%777%${registros.codigo}`);
        }
    });
    var resultado = cadena.join('%888%');
    return resultado;
}
function combertirDetalleConsulta(codigo){   
    var registros = obtenerDetalleComoArray();
    var cadena = [];
    registros.forEach(function(registros) {
        if(registros.tabla === 'ventas_detalle_consultas'){
            cadena.push(`${codigo}%777%${registros.codigo}`);
        }
    });
    var resultado = cadena.join('%888%');
    return resultado;
}

function obtenerDetalleComoArray(){
    var table = $('#tabla');
    productos = [];
    var numeroFilas = table.find('tr').length - 1; // Resta 1 si hay un encabezado
    for (let x = 1; x <= numeroFilas; x++) {
        var nuevo = {
            tabla: table.find('tr').eq(x).find('td').eq(0).text(),
            iva: table.find('tr').eq(x).find('td').eq(1).text(),
            codigo: table.find('tr').eq(x).find('td').eq(2).text(),
            descripcion: table.find('tr').eq(x).find('td').eq(3).text(),
            cantidad: table.find('tr').eq(x).find('td').eq(4).text().replace(/\./g, ''),
            precio: table.find('tr').eq(x).find('td').eq(5).text().replace(/\./g, ''),
            total: table.find('tr').eq(x).find('td').eq(6).text().replace(/\./g, '')
        };
        productos.push(nuevo);
    }
    return productos;
}


function eliminarDetalleServicio(button) {
    $(button).closest('tr').remove();
    calcularTotal();
}

function calcularTotal() {
    let total = 0;
    let exenta = 0;
    let iva5 = 0;
    let iva10 = 0;
    let ivaTotal = 0;
    $('#detalleVenta tr').each(function () {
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
    $('#totalVenta').val(formatoNumero(total));
}


 

function formatearNumFactura(numero) {
    // Asegurarse de que el número sea un entero
    numero = parseInt(numero, 10);
    
    // Formatear el número con ceros a la izquierda
    const numeroFormateado = String(numero).padStart(7, '0');
    
    // Devolver en el formato deseado
    return `001-001-${numeroFormateado}`;
}
function extraerNumero(cadena) {
    // Dividir la cadena por el guion y obtener la última parte
    const partes = cadena.split('-');
    
    // Asegurarse de que hay al menos tres partes
    if (partes.length < 3) {
        throw new Error('Formato inválido');
    }
    
    // Obtener el último elemento y convertirlo a número entero
    const numero = parseInt(partes[2], 10);
    
    return numero;
}


const obtenerNumFactura = async () =>{
    return new Promise((resolve, reject) => {
        $.ajax({
            type: 'POST',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'obtenerNumFactura'
            }
        })
        .done(function(json) {
            $.each(json, function(i, obj){
                resolve(obj.num_factura);
            })
        })
        .fail(function (jqXHR, textStatus, errorThrown) {
            console.log("Error!. Depurando, respuesta del servidor: \n\n" + jqXHR.responseText);
            toastr.error("Hubo un error al comunicarse con el servidor...", "Atención:");
            reject(false);
        });
    })
}

function buscarPaciente() {
    const codigo = $('#codPaciente').val();
    if(ruc){
        $.ajax({
            type: 'POST',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'obtener',
                "tabla": 'pacientes',
                "campos": 'cod_paciente,nombre_paciente,apellido_paciente,ci_paciente,ruc_paciente,razon_paciente',
                "condicion": 'cod_paciente = "' + codigo + '"'
            }
        })
        .done(function(json) {
            if (json.operacion === "false" || json.length === 0) {
                $('#codPaciente').val('');
                $('#nombrePaciente').val('');
                $('#ruc').val('');
                $('#nombre').val('');
                $('#obtener_detalle').prop('hidden', true);
            }else{
                $.each(json, function(i, obj){
                    $('#codPaciente').val(obj.cod_paciente);
                    $('#nombrePaciente').val(obj.nombre_paciente + ' ' + obj.apellido_paciente);
                    $('#ruc').val(obj.ruc_paciente || obj.ci_paciente);
                    $('#nombre').val(obj.razon_paciente || obj.nombre_paciente + ' ' + obj.apellido_paciente);
                });
                $('#obtener_detalle').prop('hidden', false);
            }
        })
        .fail(function (jqXHR, textStatus, errorThrown) {
            console.log("Error!. Depurando, respuesta del servidor: \n\n" + jqXHR.responseText);
            toastr.error("Hubo un error al comunicarse con el servidor...", "Atención:");
        });
    }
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
var dataTable; // Variable global para el DataTable

function cargarGrillaPacientes() {
    // Verifica si el DataTable ya está inicializado
    if (!$.fn.dataTable.isDataTable('#proveedores-grid')) {

        dataTableProveedores = $('#proveedores-grid').DataTable({
            pageLength: 10, // Cantidad de registros que se va a ver
            lengthChange: false,
            "language": {
                "url": "../../js/datatables_es.json",
                "search": "Buscar paciente:", // Personaliza el texto del buscador
                "searchPlaceholder": "Ingrese nombre, apellido, CI, RUC o razón social"
            },
            "processing": true,
            "serverSide": true,
            "ajax": {
                url: "../../servicios/BaseDatos.php",
                type: "post",  // método, por defecto get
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
            dom: '<"top"f>rt<"bottom"lp><"clear">', // Puedes personalizar la posición del buscador aquí si lo deseas
            columnDefs: [
                // Ordenar las columnas para mayor legibilidad y agregar los botones en una sola celda con los datos
                { 
                    targets: 0, 
                    data: 'cod_paciente',
                    visible: false, 
                    responsivePriority: 1 
                },
                { 
                    targets: 1, 
                    data: 'nombre_paciente',
                    responsivePriority: 1 
                },
                { 
                    targets: 2, 
                    data: 'apellido_paciente',
                    responsivePriority: 2 
                },
                { 
                    targets: 3, 
                    data: 'ci_paciente',
                    responsivePriority: 2 
                },
                { 
                    targets: 4, 
                    data: 'ruc_paciente',
                    responsivePriority: 2 
                },
                { 
                    targets: 5, 
                    data: 'razon_paciente',
                    responsivePriority: 2 
                },
                {
                    targets: 6,
                    data: null,
                    className: "text-center",
                    orderable: false,
                    responsivePriority: 1,
                    width: "10%",
                    render: function (data, type, row) {
                        // Puedes agregar más botones aquí si lo deseas
                        return `
                            <div>
                                <button onclick="seleccionarPaciente('${row.cod_paciente}')" class="btn btn-sm btn-primary" title="Seleccionar">
                                    <i class="bi bi-hand-index"></i>
                                </button>
                            </div>
                        `;
                    }
                }
            ],
            // Agregamos el fondo blanco al buscador después de inicializar la tabla
            "initComplete": function(settings, json) {
                // El input del buscador tiene la clase 'form-control' por defecto en DataTables Bootstrap
                // Si no la tiene, puedes agregarla aquí también
                $('.dataTables_filter input[type="search"]').css('background-color', '#fff');
            }
        });
    } else {
        // Si ya está inicializado, simplemente actualiza los datos
        dataTableProveedores.ajax.reload(null, false); // false para no resetear la paginación
    }
}
function seleccionarPaciente(codigo){
    $.ajax({
        type: 'POST',
        url: "../../servicios/BaseDatos.php",
        data: {
            "concepto": 'obtener',
            "tabla": 'pacientes',
            "campos": 'nombre_paciente,apellido_paciente,ruc_paciente,razon_paciente',
            "condicion": 'cod_paciente =' + codigo
        }
    })
    .done(function(json) {
        if (json.operacion === "false" || json.length === 0) {
            $('#codPaciente').val('');
            $('#nombrePaciente').val('');
            $('#ruc').val('');
            $('#nombre').val('');
            $('#obtener_detalle').prop('hidden', true); 
            toastr.info("No se encontro al paciente", "Información:");
        }else{
            $.each(json, function(i, obj){
                // Aquí puedes hacer algo con la información del proveedor
                $('#codPaciente').val(codigo);
                $('#nombrePaciente').val(obj.nombre_paciente + ' ' + obj.apellido_paciente);
                $('#ruc').val(obj.ruc_paciente);
                $('#nombre').val(obj.razon_paciente);
            });
            $('#obtener_detalle').prop('hidden', false); 
            $('#obtener_detalle').focus(); 
        }
    })
    .fail(function (jqXHR, textStatus, errorThrown) {
        console.log("Error!. Depurando, respuesta del servidor: \n\n" + jqXHR.responseText);
        toastr.error("Hubo un error al comunicarse con el servidor...", "Atención:");
    });
    $('#modal-pacientes').modal('hide');
}



function cargarGrillaServicios() {
    let codigo = $('#codPaciente').val();
    $.ajax({
        type: 'POST',
        url: "../../servicios/BaseDatos.php",
        data: {
            "concepto": 'obtenerDeudas',
            "condicion": `cod_paciente = ${codigo} `
        }
    })
    .done(function(json) {
        if (json.operacion === "false" || json.length === 0) {
            toastr.error('El paciente no tiene deudas', 'Atención:');
        }else{
            $('#detalleServicios').empty();
            $.each(json, function(i, obj){
                $('#detalleServicios').append(`
                    <tr>
                        <td hidden>${obj.tabla}</td>
                        <td hidden>${obj.iva}</td>
                        <td>${obj.cod_venta}</td>
                        <td>${obj.descripcion}</td>
                        <td>${formatoNumero(parseFloat(obj.cantidad))}</td>
                        <td>${formatoNumero(parseFloat(obj.precio))}</td>
                        <td>${formatoNumero(parseFloat(obj.total))}</td>
                        <td class="text-center">
                            <div class="form-check d-flex justify-content-center align-items-center" style="height: 100%;">
                                <input class="form-check-input" type="checkbox" checked id="fila${i+1}" style="transform: scale(1.5); cursor: pointer;">
                            </div>
                        </td>
                    </tr>
                `);
            });
            sumarTotalesServicios();
            $('#modal-obtener').modal('show');
        }
    })
    .fail(function (jqXHR, textStatus, errorThrown) {
        console.log("Error!. Depurando, respuesta del servidor: \n\n" + jqXHR.responseText);
        toastr.error("Hubo un error al comunicarse con el servidor...", "Atención:");
    });
}
function sumarTotalesServicios() {
    let totalSum = 0;

    $('#detalleServicios tr').each(function() {
        const checkbox = $(this).find('input[type="checkbox"]');
        if (checkbox.is(':checked')) {
            const total = parseFloat($(this).find('td:nth-child(7)').text().replace(/\./g,"")); // Asegúrate de que el índice sea correcto
            totalSum += total;
        }
    });

    $('#totalServicios').val(formatoNumero(totalSum));
}

function confirmarServicios(){
    // Vacía la tabla de destino antes de copiar
    $('#detalleVenta').empty(); 
    

    $('#detalleServicios tr').each(function() {
        const checkbox = $(this).find('input[type="checkbox"]');
        if (checkbox.is(':checked')) {
            // Clona la fila actual y la agrega a la tabla de destino
            const nuevaFila = $(this).clone();
            // Elimina la última celda de la fila clonada
            nuevaFila.find('td:last').remove();
            nuevaFila.append(`<td><button type="button" class="btn btn-danger btn-sm" onclick="eliminarDetalleServicio(this)">Eliminar</button></td>`);
            $('#detalleVenta').append(nuevaFila);
        }
    });
    $('#modal-obtener').modal('hide');
    calcularTotal();
}

function seleccionarProducto(codigo){
    $.ajax({
        type: 'POST',
        url: "../../servicios/BaseDatos.php",
        data: {
            "concepto": 'obtener',
            "tabla": 'productos',
            "campos": 'codigo_barras_producto,descripcion_producto,tipo_iva_producto',
            "condicion": 'cod_producto =' + codigo
        }
    })
    .done(function(json) {
        if (json.operacion === "false" || json.length === 0) {
            $('#codigoProducto').val('');
            $('#ivaProducto').val('');
            $('#codigoBarras').val('');
            $('#nombreProducto').val('');
        }else{
            $.each(json, function(i, obj){
                // Aquí puedes hacer algo con la información del producto
                $('#codigoProducto').val(codigo);
                $('#codigoBarras').val(obj.codigo_barras_producto);
                $('#nombreProducto').val(obj.descripcion_producto);
                $('#ivaProducto').val(obj.tipo_iva_producto);
            });
            $('#modal-productos').modal('hide');
            $('#cantidad').focus();
        }
    })
    .fail(function (jqXHR, textStatus, errorThrown) {
        console.log("Error!. Depurando, respuesta del servidor: \n\n" + jqXHR.responseText);
        toastr.error("Hubo un error al comunicarse con el servidor...", "Atención:");
    });
}

function generarCuotas() {
    let cuotas = $('#cuotas').val();
    let plazo = $('#plazo').val();
    // let fechaInicio = $('#fecha').val();
    let fechaInicio = '01-05-2025';
    let total = $('#montoCredito').val().replace(/,/g, '');
    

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

    const montoCuota = (total / cuotas).toFixed(2);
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
    $('#editImporte').val(cuotas.importe);
    const [d, m, y] = cuotas.vencimiento.split("-");
    $('#editVencimiento').val(`${y}-${m}-${d}`);

    $('#modalEditarCuota').modal('show');
}
function saveEdit(){
    let index = parseInt($('#editNumero').val()) - 1;
    let nuevoImporte = parseFloat($('#editImporte').val()).toFixed(2);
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



