
$(document).ready(function () {
    verificarSesion2();   
});
function verificarSesion2() {
    if (sessionStorage.usuariologueado != "1") {
        $("#seguridad").prop('hidden', false);
        $("#principal").prop('hidden', true);
        timer(
            5000, // milliseconds
            function(timeleft) { // called every step to update the visible countdown
                $("#segundos").html("En " + timeleft + " segundos será redirigido...");
                $("#mensaje-seguridad").val('No está autorizado!, para acceder al Sistema...');
            },
            function() { // what to do after
                location.href = '../../menu.html';
            }
        );
    }else{
        verificarRol2();
    }
}
const verificarRol2 = async ( ) => {
    console.log('verificarRol');
    if(!sessionStorage.usuarionombre){
        sessionStorage.usuariologueado = '';
        verificarSesion2();
        return false;
    }
    rol = await obtenerRol2(sessionStorage.usuarionombre);
    if(rol != 'ADMINISTRADOR' && rol != 'CAJERO' && rol != 'SECRETARIO'){
        sessionStorage.usuariologueado = '';
        verificarSesion2();
        return false;
    } 
    cargarDatosFactura();
}
function obtenerRol2(usuario) {
    return new Promise((resolve, reject) => {
        $.ajax({
            type: 'POST',
            url: "../../servicios/BaseDatos.php",
            data: {
                "concepto": 'obtener',
                "tabla": 'usuarios',
                "campos": 'rol_usuario',
                "condicion": "usuario = '" + usuario + "'"
            }
        })
        .done(function(json) {
            $.each(json, function(i, obj){
                resolve(obj.rol_usuario);
            })
        })
        .fail(function(jqXHR, textStatus, errorThrown) {
            console.log("Verificar obtension de rol Error. Respuesta del servidor: \n\n" + jqXHR.responseText);
            toastr.error("Hubo un error al comunicarse con el servidor...", "Atención:");
            reject(false);
        });
    });
}



function cargarDatosFactura(){
     let cabecera = JSON.parse(sessionStorage.cabeceraFactura);
     let detalle = JSON.parse(sessionStorage.detalleFactura);
     console.log(cabecera);
     console.log(detalle);

     let detalleResumido = [];
     let totalProcedimiento = 0;
     if(detalle.length > 15){
         for(dt of detalle){
             if(dt.tabla != 'ventas_detalle_consultas'){
                 totalProcedimiento += parseFloat(dt.total);
             }else{
                 detalleResumido.push(dt);
             }            
         }
         if(totalProcedimiento != 0){
             let procedimiento = {
                 tabla: 'ventas_detalle_procedimiento_interno',
                 codigo: '1',
                 descripcion: 'RESUMEN DE PROCEDIMIENTO INTERNO',
                 cantidad: '1',
                 precio: totalProcedimiento,
                 total: totalProcedimiento
             }
             detalleResumido.push(procedimiento);
         }
     }else{
        detalleResumido = detalle;
     }





    cabecera.forEach(function(cabecera){
        console.log();
        $('#fechaHora').text(formatearFecha(cabecera.fecha));
        $('#ruc').text(cabecera.ruc);
        $('#nombre').text(cabecera.nombre);
        $('#paciente').text(cabecera.paciente);
        $('#timbrado').text(cabecera.timbrado);
        $('#factura').text(cabecera.factura);
        $('#exentas').text(cabecera.exentas);
        $('#iva5').text(cabecera.cinco);
        $('#iva10').text(cabecera.diez);
        $('#totalIva').text(cabecera.totalIva);
        $('#totalGrabado').text(formatoNumero(parseFloat((cabecera.total).replace(/\./g,'')) - parseFloat((cabecera.totalIva).replace(/\./g,''))));
        $('#totalVenta').text(cabecera.total);
        $('#numerosALetras').text('GUARANIES: ' + numeroALetras(parseFloat(cabecera.total.replace(/\./g,''))));
    });
    detalleResumido.forEach(function(detalle, index){
        $('#tablaDetalle').append(`
            <tr class="centered border">
                <td class="">${index + 1}</td>
                <td class="text-start">${detalle.descripcion}</td>
                <td class="">${formatoNumero(detalle.cantidad)}</td>
                <td class="text-center">${formatoNumero(detalle.precio)}</td>
                <td class="text-center">${formatoNumero(detalle.total)}</td>
            </tr>
        `);
    });
    imprimir();
}

function formatoNumero(numero, separadorMiles = '.') {
    const numStr = numero.toString();
    const [parteEntera] = numStr.split('.'); // Ignora la parte decimal

    let parteEnteraFormateada = '';
    for (let i = parteEntera.length - 1, contador = 0; i >= 0; i--, contador++) {
        parteEnteraFormateada = parteEntera[i] + parteEnteraFormateada;
        if (contador % 3 === 2 && i !== 0) {
            parteEnteraFormateada = separadorMiles + parteEnteraFormateada;
        }
    }

    return parteEnteraFormateada;
}   
function formatearFecha(date) {
    let fecha = new Date(date);

    let dia = ('0' + fecha.getDate()).slice(-2); // Añade un cero inicial si es necesario
    let mes = ('0' + (fecha.getMonth() + 1)).slice(-2); // Los meses comienzan desde 0, por lo que se añade 1
    let año = fecha.getFullYear();

    return `${dia}/${mes}/${año}`;
}

// function imprimir(){
//     window.print();
//     // window.location.href = "ventas.html";
// }
async function imprimir() {
    window.print();
    setTimeout(function() {
        window.location.href = "ventas.html";
    }, 1000); 
}









