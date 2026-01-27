let metodosPago = [];

$(document).ready(function () {
    if(!verificarSesion()){
        return false;
    }
    if(verificarRol()){
        cargarArqueo();
    } 
});

function formatearNumFactura(numero) {
    // Asegurarse de que el número sea un entero
    numero = parseInt(numero, 10);
    
    // Formatear el número con ceros a la izquierda
    const numeroFormateado = String(numero).padStart(7, '0');
    
    // Devolver en el formato deseado
    return `001-001-${numeroFormateado}`;
}
function obtenerDatosArqueoCaja() {
    return new Promise(function(resolve, reject) {
        $.ajax({
            url: '.../../../../servicios/BaseDatos.php',
            type: 'post',
            data: {
                "concepto": 'arqueoCaja',
                "condicion": 'vc.cod_caja_venta = ' +sessionStorage.codCaja
            },
            success: function(obj) {
                resolve(obj.data);
            },
            error: function(xhr, status, error) {
                console.error('Error al obtener los datos del arqueo de caja:', error);
                toastr.error('No se pudieron obtener los datos del arqueo de caja.');
                reject(error);
            }
        });
    });
}

async function cargarArqueo() {
    let caja = await obtenerRegistro2('cajas ca join usuarios us ON ca.cod_usuario_caja=us.cod_usuario', 'us.usuario, ca.fecha_apertura,ca.fecha_cierre', 'cod_caja = ' + sessionStorage.codCaja);
    $('#apertura').text(formatearFechaHoraDeyyyy_a_dd_mm_yyyy(caja[0].fecha_apertura));
    $('#cierre').text(formatearFechaHoraDeyyyy_a_dd_mm_yyyy(caja[0].fecha_cierre));
    $('#usuario').text(caja[0].usuario);
    $('#caja').text(sessionStorage.codCaja);
    
    
    let datos = await obtenerDatosArqueoCaja();
    // Se insertan las filas 
    datos.forEach(element => {
        $('#principal').append(`
            <div class="fila">
                <div class="fila-tabla">
                    <p class="fila-cod-arqueo">${element.cod_venta ?? ''}<span id="codigoArqueo"></span></p>
                    <p class="fila-fecha-arqueo">${element.fecha_venta ?? ''}<span id="fechaDetalle"></span></p>
                    <p class="fila-paciente-arqueo">${element.paciente ?? ''}<span id="pacienteDetalle"></span></p>
                    <p class="fila-factura-arqueo">${formatearNumFactura(element.num_factura) ?? ''}<span id="facturaDetalle"></span></p>
                    <p class="fila-concepto-arqueo">${element.concepto ?? ''}<span id="conceptoDetalle"></span></p>
                    <p class="fila-pago-arqueo">${element.metodos_pago ?? ''}<span id="pagoDetalle"></span></p>
                    <p class="fila-total-arqueo">${formatoNumero(element.total) ?? ''}<span id="totalDetalle"></span></p>
                    <p class="fila-medico-arqueo">${element.medico ?? ''}<span id="medicoDetalle"></span></p>
                </div>
            </div>    
        `)
    });
    
    for(element of datos){
        let pago = await obtenerRegistro2('metodo_pago_venta', 'metodo_pago_venta, importe_metodo_pago_venta', 'cod_venta_metodo_pago = ' + element.cod_venta);
        // console.log("🚀 ~ cargarArqueo ~ pago:", pago)
        pago.forEach(pago =>{
            metodosPago.push(pago);
        })
    }
    // console.log ("🚀 ~ cargarArqueo ~ metodosPago:", metodosPago)
   
    let efectivo = 0;
    let debito = 0;
    let credito = 0;
    let cheque = 0;
    let transferencia = 0;
    let qr = 0;
    let neto = 0;
    let saldo = 0;

    metodosPago.forEach(element =>{
        switch (element.metodo_pago_venta) {
            case 'EFECTIVO':
                efectivo += element.importe_metodo_pago_venta;
                neto += element.importe_metodo_pago_venta;
                saldo += element.importe_metodo_pago_venta;
                break;
            case 'TARJETA DEBITO':
                debito += element.importe_metodo_pago_venta;
                neto += element.importe_metodo_pago_venta;
                break;
            case 'TARJETA CREDITO':
                credito += element.importe_metodo_pago_venta;
                neto += element.importe_metodo_pago_venta;
                break;
            case 'CHEQUE':
                cheque += element.importe_metodo_pago_venta;
                neto += element.importe_metodo_pago_venta;
                break;
            case 'TRANSFERENCIA':
                transferencia += element.importe_metodo_pago_venta;
                neto += element.importe_metodo_pago_venta;
                break;
            case 'PAGO QR':
                qr += element.importe_metodo_pago_venta;
                neto += element.importe_metodo_pago_venta;
                break;
        
            default:
                break;
        }
    })  
    // Se inserta el resumen 
    $('#principal').append(`
        <div class="resumen-arqueo">
            <h3 class="resumen-arqueo-titulo">Resumen de Ingresos</h3>
            <div class="resumen-arqueo-contenido">
                <div class="resumen-arqueo-bloque resumen-arqueo-bloque-neto">
                    <p class="resumen-arqueo-label"><strong>Ingreso Neto</strong></p>
                    <p id="ingresoNeto" class="resumen-arqueo-neto">Gs. ${formatoNumero(neto)}</p>
                </div>
                <div class="resumen-arqueo-bloque resumen-arqueo-bloque-tipos">
                    <p class="resumen-arqueo-label"><strong>Ingreso por Tipo de Valor:</strong></p>
                    <ul id="ingresoPorTipo" class="resumen-arqueo-lista-tipos">
                        <li><span>Efectivo:</span> <span id="ingresoEfectivo" class="resumen-arqueo-tipo-valor">Gs. ${formatoNumero(efectivo)}</span></li>
                        <li><span>Tarjeta débito:</span> <span id="ingresoDebito" class="resumen-arqueo-tipo-valor">Gs. ${formatoNumero(debito)}</span></li>
                        <li><span>Tarjeta crédito:</span> <span id="ingresoCredito" class="resumen-arqueo-tipo-valor">Gs. ${formatoNumero(credito)}</span></li>
                        <li><span>Transferencia:</span> <span id="ingresoTransferencia" class="resumen-arqueo-tipo-valor">Gs. ${formatoNumero(transferencia)}</span></li>
                        <li><span>Cheque:</span> <span id="ingresoTransferencia" class="resumen-arqueo-tipo-valor">Gs. ${formatoNumero(cheque)}</span></li>
                        <li><span>Pago QR:</span> <span id="ingresoTransferencia" class="resumen-arqueo-tipo-valor">Gs. ${formatoNumero(qr)}</span></li>
                    </ul>
                </div>
                <div class="resumen-arqueo-bloque resumen-arqueo-bloque-saldo">
                    <p class="resumen-arqueo-label"><strong>Saldo en Efectivo </strong></p>
                    <p id="saldoEfectivo" class="resumen-arqueo-saldo">Gs. ${formatoNumero(saldo)}</p>
                </div>
            </div>
        </div>
        <div id="info-impresion-arqueo">
            <a><strong>Fecha y hora de impresión:</strong> <span >${moment().format('DD/MM/YYYY HH:mm:ss')}</span></a>
            <a><strong>Usuario que imprimió:</strong> <span>${sessionStorage.usuarionombre}</span></a>
        </div>    
    `)

    imprimir();
}

function imprimir() {
    window.print();
    window.location.href = "../habilitacionesCaja/habilitaciones_caja.html";
}
