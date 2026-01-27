<?php
header('Content-type: application/json; charset=utf-8');
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
require_once("ConexionBD.php");

$jsondata;

if(isset($_POST['concepto'])){
    $concepto = $_POST['concepto'];
    switch($concepto){
        case 'guardar': 
            $jsondata = guardar();
            break;
        case 'guardarUsuario': 
            $jsondata = guardarCifrado();
            break;
        case 'modificarUsuario': 
            $jsondata = modificarCigfrado();
            break;
        case 'modificarUsuarioContra': 
            $jsondata = modificarUsuarioContra();
            break;
        case 'guardarTransaccion': 
            $jsondata = guardarTransaccion();
            break;
        case 'modificar':
            $jsondata = modificar();
            break;
        case 'eliminar':
            $jsondata = eliminar();
            break;
        case 'obtener':
            $jsondata = obtenerRegistro();
            break;
        case 'obtener2':
            $jsondata = obtenerRegistro2();
            break;
        case 'obtenerDetalleVentas':
            $jsondata = obtenerDetalleVentas();
            break;
        case 'setMovimientoCobro':
            $jsondata = setMovimientoCobro();
            break;
        case 'obtenerDeudas':
            $jsondata = obtenerDeudas();
            break;
        case 'obtenerDeudasPorFecha':
            $jsondata = obtenerDeudasPorFecha();
            break;
        case 'procedimiento':
            $jsondata = procedimientoBaseDatos();
            break;
        case 'obtenerNumFactura':
            $jsondata = obtenerNumFactura();
            break;
        case 'cargarGrilla':
            $jsondata = cargarGrilla();
            break;
        case 'cargarGrilla2':
            $jsondata = cargarGrilla2();
            break;
        case 'cargarGrilla3':
            $jsondata = cargarGrilla3();
            break;
        case 'reporteVentas':
            $jsondata = reporteVentas();
            break;
        case 'reporteCompras':
            $jsondata = reporteCompras();
            break;
        case 'reporteMtoProductos':
            $jsondata = reporteMtoProductos();
            break;
        case 'arqueoCaja':
            $jsondata = arqueoCaja();
            break;
        case 'obtenerCodigo': 
            $jsondata = obtenerMaxCodigo();
            break;
        case 'verificarDuplicidad': 
            $jsondata = verificarDuplicidad();
            break;
        default: 
            $jsondata = array("operacion" => "false");
            break;
    }
}

function guardarCifrado() {    
    $cod_usuario = $_POST['cod_usuario'];
    $nombre_usuario = $_POST['nombre_usuario'];
    $ci_usuario = $_POST['ci_usuario'];
    $telefono_usuario = $_POST['telefono_usuario'];
    $correo_usuario = $_POST['correo_usuario'];
    $usuario = $_POST['usuario'];
    $rol_usuario = $_POST['rol_usuario'];
    $contraseña = $_POST['contraseña'];

    $conexion = ConexionBD();
    try {
        $sql = "INSERT INTO usuarios (cod_usuario, nombre_usuario, ci_usuario, telefono_usuario, correo_usuario, usuario, rol_usuario, contraseña) 
                VALUES (:parametro1, :parametro2, :parametro3, :parametro4, :parametro5, :parametro6, :parametro7, SHA2(:parametro8, 512))";
        $stmt = $conexion->prepare($sql);
        $stmt->bindParam(":parametro1", $cod_usuario);
        $stmt->bindParam(":parametro2", $nombre_usuario);
        $stmt->bindParam(":parametro3", $ci_usuario);
        $stmt->bindParam(":parametro4", $telefono_usuario);
        $stmt->bindParam(":parametro5", $correo_usuario);
        $stmt->bindParam(":parametro6", $usuario);
        $stmt->bindParam(":parametro7", $rol_usuario);
        $stmt->bindParam(":parametro8", $contraseña);
        // echo $sql;
        $resultado = $stmt->execute();
        return array("operacion" => "true");
    } catch (PDOException $e) {
        // tratamiento del error
        return array("operacion" => "false", "mensaje" => $e->GetMessage());
    }
}

function modificarCigfrado() {
    
    $cod_usuario = $_POST['cod_usuario'];
    $nombre_usuario = $_POST['nombre_usuario'];
    $ci_usuario = $_POST['ci_usuario'];
    $telefono_usuario = $_POST['telefono_usuario'];
    $correo_usuario = $_POST['correo_usuario'];
    $usuario = $_POST['usuario'];
    $rol_usuario = $_POST['rol_usuario'];
    $contraseña = $_POST['contraseña'];

    // Si la contraseña está vacía, establecerla a NULL
    if (empty($contraseña)) {
        $contraseña_param = null;
    } else {
        $contraseña_param = $contraseña; // Usar la función hash nativa de PHP
    }

    $conexion = ConexionBD();
    try {
        $sql = "UPDATE usuarios SET 
        nombre_usuario = :parametro2, 
        ci_usuario = :parametro3, 
        telefono_usuario = :parametro4, 
        correo_usuario = :parametro5,
        usuario = :parametro6,
        rol_usuario = :parametro7,
        contraseña = COALESCE(SHA2(:parametro8, 512),contraseña)
        WHERE cod_usuario = :parametro1; ";

        $stmt = $conexion->prepare($sql);
        $stmt->bindParam(":parametro1", $cod_usuario);
        $stmt->bindParam(":parametro2", $nombre_usuario);
        $stmt->bindParam(":parametro3", $ci_usuario);
        $stmt->bindParam(":parametro4", $telefono_usuario);
        $stmt->bindParam(":parametro5", $correo_usuario);
        $stmt->bindParam(":parametro6", $usuario);
        $stmt->bindParam(":parametro7", $rol_usuario);
        $stmt->bindParam(":parametro8", $contraseña_param);
        $resultado = $stmt->execute();
        // echo $sql;
        return array("operacion" => "true");
    } catch (PDOException $e) {
        // tratamiento del error
        return array("operacion" => "false", "mensaje" => $e->GetMessage());
    }
}

function modificarUsuarioContra() {
    
    $cod_usuario = $_POST['cod_usuario'];
    $usuario = $_POST['usuario'];
    $contraseña = $_POST['contraseña'];

    // Si la contraseña está vacía, establecerla a NULL
    if (empty($contraseña)) {
        $contraseña_param = null;
    } else {
        $contraseña_param = $contraseña; // Usar la función hash nativa de PHP
    }

    $conexion = ConexionBD();
    try {
        $sql = "UPDATE usuarios SET usuario = :parametro2, contraseña = COALESCE(SHA2(:parametro3, 512),contraseña)
        WHERE cod_usuario = :parametro1; ";

        $stmt = $conexion->prepare($sql);
        $stmt->bindParam(":parametro1", $cod_usuario);
        $stmt->bindParam(":parametro2", $usuario);
        $stmt->bindParam(":parametro3", $contraseña_param);
        $resultado = $stmt->execute();
        // return $sql;
        return array("operacion" => "true");
    } catch (PDOException $e) {
        // tratamiento del error
        return array("operacion" => "false", "mensaje" => $e->GetMessage());
    }
}

function guardar() {

    $tabla = $_POST['tabla'];
    $campos = $_POST['campos'];
    $valores = $_POST['valores'];

    // Separar la cadena en un array
    $campos_bd = explode(",", $campos);
    $valores_bd = explode("|;", $valores);
    
    $cantidad = count($campos_bd);

    $conexion = ConexionBD();

    try {
        // Crear la consulta SQL
        $placeholders = array_map(function($index) {
            return ":parametro" . ($index + 1);
        }, array_keys($valores_bd));

        $sql = "INSERT INTO " . $tabla . " (" . implode(", ", $campos_bd) . ") VALUES (" . implode(", ", $placeholders) . ")";

        $stmt = $conexion->prepare($sql);
        // Asignar los valores a los parámetros
        foreach ($valores_bd as $index => $valor) {
            $stmt->bindParam(":parametro" . ($index + 1), $valores_bd[$index]);
        }
        
        $resultado = $stmt->execute();

        return array("operacion" => "true");
    } catch (PDOException $e) {
        // Tratamiento del error
        return array("operacion" => "false", "mensaje" => $e->getMessage());
    }
}

function modificar() {
    $tabla = $_POST['tabla'];
    $campos = $_POST['campos'];
    $valores = $_POST['valores'];
    $condicion = $_POST['condicion'];

    // Separar la cadena en un array
    $campos_bd = explode(",", $campos);
    $valores_bd = explode("|;", $valores);
    // return $valores_bd;
    
    $conexion = ConexionBD();

    try {
        // Crear los placeholders
        $placeholders = array_map(function($index) {
            return ":parametro" . ($index + 1);
        }, array_keys($valores_bd));
        // Crear la consulta SQL
        $setClause = [];
        foreach ($campos_bd as $index => $campo) {
            $setClause[] = "$campo = " . $placeholders[$index];
        }
        
        $sql = "UPDATE " . $tabla . " SET " . implode(", ", $setClause) . " WHERE " . $condicion;
        // echo "{tabla}: {$sql} <br>";
        $stmt = $conexion->prepare($sql);
        
        // Asignar los valores a los parámetros
        foreach ($valores_bd as $index => $valor) {
            $stmt->bindParam(":parametro" . ($index + 1), $valores_bd[$index]);
        }

        // return $sql;
        $resultado = $stmt->execute();

        return array("operacion" => "true");
    } catch (PDOException $e) {
        // Tratamiento del error
        return array("operacion" => "false", "mensaje" => $e->getMessage());
    }
}

function eliminar(){
    //recibo los datos y los decodifico con PHP
    $tabla = $_POST['tabla'];
    $condicion = $_POST['condicion'];
    
    $conexion = ConexionBD();
    
    try {
        $stmt = $conexion->prepare("DELETE FROM " . $tabla ." WHERE " . $condicion . ";");
        $stmt->execute();
        return array("operacion" => "true");
    } catch (PDOException $e) {
        // Tratamiento del error
        return array("operacion" => "false", "mensaje" => $e->getMessage());
    }    
}

function obtenerRegistro(){
    //recibo los datos y los decodifico con PHP
    $tabla = $_POST['tabla'];
    $campos = $_POST['campos'];
    $condicion = $_POST['condicion'];

    // Separar la cadena en un array
    $columns = explode(",", $campos);
    $cantidad = count($columns);

    $conexion = ConexionBD();

    $sql = "SELECT " . implode(", ", $columns) . " FROM " . $tabla . " WHERE " . $condicion;
    // return $sql;
    try {
        $stmt = $conexion->prepare($sql);
        $stmt->execute();
        $result = $stmt->fetchAll(PDO::FETCH_ASSOC);
        return $result;
    } catch (PDOException $e)    {
        // Manejo de errores en la consulta
        return array("operacion" => "false " . $sql, "mensaje" => $e->getMessage());
    }
}
function obtenerRegistro2(){
    //recibo los datos y los decodifico con PHP
    $tabla = $_POST['tabla'];
    $campos = $_POST['campos'];
    $condicion = $_POST['condicion'];

    // Separar la cadena en un array
    $columns = explode("%999%", $campos);
    $cantidad = count($columns);

    $conexion = ConexionBD();

    $sql = "SELECT " . implode(", ", $columns) . " FROM " . $tabla . " WHERE " . $condicion;
    // return $sql;
    try {
        $stmt = $conexion->prepare($sql);
        $stmt->execute();
        $result = $stmt->fetchAll(PDO::FETCH_ASSOC);
        return $result;
    } catch (PDOException $e)    {
        // Manejo de errores en la consulta
        return array("operacion" => "false " . $sql, "mensaje" => $e->getMessage());
    }
}
function obtenerNumFactura() {    
    $conexion = ConexionBD();
    $sql = "
        SELECT COALESCE(MAX(num_factura)+1, 1) AS num_factura FROM ventas_cabecera
        WHERE estado_factura = 'ACTIVO';
    "; 

    try {
        $stmt = $conexion->prepare($sql);
        $stmt->execute();
        $result = $stmt->fetchAll(PDO::FETCH_ASSOC);
        $resultados = array();

        foreach ($result as $row) {
            $resultados[] = array(
                'num_factura' => $row['num_factura']
            );
        }

        return $resultados;
    } catch (PDOException $e) {
        // Manejo de errores en la consulta
        return array("operacion" => "false", "mensaje" => $e->getMessage());
    }
}
function procedimientoBaseDatos() {
    // Recibo los datos y los decodifico con PHP
    $procedimiento = $_POST['nomProcedimiento'];
    $codigo = $_POST['codigo'];
    $conexion = ConexionBD();
    
    $sql = "CALL "; 
    
    if (!empty($codigo)) {
        $sql .= $procedimiento . "(" . $codigo . ");";
    }else{
        $sql .= $procedimiento . "();";
    }
    // return $sql;

    try {
        $stmt = $conexion->prepare($sql);
        $stmt->execute();
        $result = $stmt->fetchAll(PDO::FETCH_ASSOC);
        // return $result;
        $resultados = array();

        foreach ($result as $row) {
            $resultados[] = array(
                'tabla' => $row['tabla'],
                'iva' => $row['iva'],
                'cod_venta' => $row['cod_venta'],
                'descripcion' => $row['descripcion'],
                'cantidad' => $row['cantidad'],
                'precio' => $row['precio'],
                'total' => $row['total']
            );
        }

        return $resultados;
    } catch (PDOException $e) {
        // Manejo de errores en la consulta
        return array("operacion" => "false", "mensaje" => $e->getMessage());
    }
}
function cargarGrilla(){
    //recibo los datos y los decodifico con PHP
    $requestData= $_REQUEST;
    $conn = ConexionBD();

    $tabla = $_POST['tabla'];
    $condicion = $_POST['condicion'];
    $campos = $_POST['campos'];
    
    // Separar la cadena en un array
    $columns = explode(",", $campos);

    $cantidad = count($columns);

    $sql = "SELECT " . $columns[0] . " FROM " . $tabla . ";";
    
    try {
        $stmt = $conn->prepare($sql);
        $stmt->execute();
        $totalData = $stmt->rowCount(); // Total de registros sin filtro
        $totalFiltered = $totalData;  // when there is no search parameter then total number rows = total number filtered rows.
    } catch (PDOException $e) {
        // Manejo de errores en la consulta
        return array("operacion" => "false", "mensaje" => $e->getMessage());
    }

    // Crear la consulta SQL
    $sql = "SELECT " . implode(", ", $columns) . " FROM " . $tabla . " WHERE 1=1";

    // Agregar condición si existe
    if (!empty($condicion)) {
        $sql .= " AND " . $condicion;
    } 

    if(!empty($requestData['search']['value']) ) {   // if there is a search parameter, $requestData['search']['value'] contains search parameter
        $sql.=" AND (";
        for ($i = 0; $i < $cantidad-1; $i++) { 
            if($i < $cantidad-2){
                $sql.= $columns[$i]." LIKE '%".$requestData['search']['value']."%' OR ";
            }else{
                $sql.=$columns[$i]." LIKE '%".$requestData['search']['value']."%' )";
            }
        }
    }

    try {
        $stmt = $conn->prepare($sql);
        $stmt->execute();
        $totalFiltered = $stmt->rowCount(); // Total de registros sin filtro
    } catch (PDOException $e) {
        // Manejo de errores en la consulta
        return array("operacion" => "false " . $sql, "mensaje" => $e->getMessage());
    }

    $sql.=" ORDER BY ". $columns[$requestData['order'][0]['column']]."   ".$requestData['order'][0]['dir']."  LIMIT ".$requestData['start']." ,".$requestData['length']."   ";

    try {
        $stmt = $conn->prepare($sql);
        $stmt->execute();
        //$result = $stmt->fetchAll(PDO::FETCH_ASSOC);
    } catch (PDOException $e) {
        // Manejo de errores en la consulta
        return array("operacion" => "false", "mensaje" => $e->getMessage());
    }

    $data = array();

    //$data = $result;
    while($row = $stmt->fetch(PDO::FETCH_ASSOC)) {  // preparing an array
        $nestedData=array();

        for ($o=0; $o < $cantidad ; $o++) { 
            $nestedData[] = $row[$columns[$o]];
        }
        $data[] = $nestedData;
    }

    $json_data = array(
        "draw"            => intval( $requestData['draw'] ),   // for every request/draw by clientside , they send a number as a parameter, when they recieve a response/data they first check the draw number, so we are sending same number in draw.
        "recordsTotal"    => intval( $totalData ),  // total number of records
        "recordsFiltered" => intval( $totalFiltered ), // total number of records after searching, if there is no searching then totalFiltered = totalData
        "data"            => $data   // total data array
    );

    return $json_data;  // send data as json format 
}
function cargarGrilla2(){
    //recibo los datos y los decodifico con PHP
    $requestData= $_REQUEST;
    $conn = ConexionBD();

    $tabla = $_POST['tabla'];
    $condicion = $_POST['condicion'];
    $campos = $_POST['campos'];
    
    // Separar la cadena en un array
    $columns = explode("%999%", $campos);

    $cantidad = count($columns);

    $sql = "SELECT " . $columns[0] . " FROM " . $tabla . ";";
    
    try {
        $stmt = $conn->prepare($sql);
        $stmt->execute();
        $totalData = $stmt->rowCount(); // Total de registros sin filtro
        $totalFiltered = $totalData;  // when there is no search parameter then total number rows = total number filtered rows.
    } catch (PDOException $e) {
        // Manejo de errores en la consulta
        return array("operacion" => "false", "mensaje" => $e->getMessage());
    }

    // Crear la consulta SQL
    $sql = "SELECT " . implode(", ", $columns) . " FROM " . $tabla . " WHERE 1=1";

    if(!empty($requestData['search']['value']) ) {   // if there is a search parameter, $requestData['search']['value'] contains search parameter
        $sql.=" AND (";
        for ($i = 0; $i < $cantidad-1; $i++) { 
            if($i < $cantidad-2){
                $sql.= $columns[$i]." LIKE '%".$requestData['search']['value']."%' OR ";
            }else{
                $sql.=$columns[$i]." LIKE '%".$requestData['search']['value']."%' )";
            }
        }
    }
    // Agregar condición si existe
    if (!empty($condicion)) {
        $sql .= " AND " . $condicion;
    } 

    try {
        $stmt = $conn->prepare($sql);
        $stmt->execute();
        $totalFiltered = $stmt->rowCount(); // Total de registros sin filtro
    } catch (PDOException $e) {
        // Manejo de errores en la consulta
        return array("operacion" => "false " . $sql, "mensaje" => $e->getMessage());
    }

    
    $sql.=" ORDER BY ";
    if(isset($_POST['orderby'])){
        $sql.= $_POST['orderby'];
    };
    $sql.= "  LIMIT ".$requestData['start']." ,".$requestData['length']."   ";
    //echo $sql;
    try {
        $stmt = $conn->prepare($sql);
        $stmt->execute();
        $result = $stmt->fetchAll(PDO::FETCH_ASSOC);
    } catch (PDOException $e) {
        // Manejo de errores en la consulta
        return array("operacion" => "false", "mensaje" => $e->getMessage());
    }

    $data = array();

    $data = $result;

    $json_data = array(
        "draw"            => intval( $requestData['draw'] ),   // for every request/draw by clientside , they send a number as a parameter, when they recieve a response/data they first check the draw number, so we are sending same number in draw.
        "recordsTotal"    => intval( $totalData ),  // total number of records
        "recordsFiltered" => intval( $totalFiltered ), // total number of records after searching, if there is no searching then totalFiltered = totalData
        "data"            => $data   // total data array
    );

    return $json_data;  // send data as json format 
}
function cargarGrilla3(){
    //recibo los datos y los decodifico con PHP
    $requestData= $_REQUEST;
    $conn = ConexionBD();

    $tabla = $_POST['tabla'];
    $condicion = $_POST['condicion'];
    $campos = $_POST['campos'];
    
    // Separar la cadena en un array
    $columns = explode(",", $campos);

    $cantidad = count($columns);

    $sql = "SELECT " . $columns[0] . " FROM " . $tabla . ";";
    
    try {
        $stmt = $conn->prepare($sql);
        $stmt->execute();
        $totalData = $stmt->rowCount(); // Total de registros sin filtro
        $totalFiltered = $totalData;  // when there is no search parameter then total number rows = total number filtered rows.
    } catch (PDOException $e) {
        // Manejo de errores en la consulta
        return array("operacion" => "false", "mensaje" => $e->getMessage());
    }

    // Crear la consulta SQL
    $sql = "SELECT " . implode(", ", $columns) . " FROM " . $tabla . " WHERE 1=1";

    // Agregar condición si existe
    if (!empty($condicion)) {
        $sql .= " AND " . $condicion;
    } 

    if(!empty($requestData['search']['value']) ) {   // if there is a search parameter, $requestData['search']['value'] contains search parameter
        $sql.=" AND (";
        for ($i = 0; $i < $cantidad; $i++) { 
            if($i < $cantidad-1){
                $sql.= $columns[$i]." LIKE '%".$requestData['search']['value']."%' OR ";
            }else{
                $sql.=$columns[$i]." LIKE '%".$requestData['search']['value']."%' )";
            }
        }
    }
    // return $sql;
    try {
        $stmt = $conn->prepare($sql);
        $stmt->execute();
        $totalFiltered = $stmt->rowCount(); // Total de registros sin filtro
    } catch (PDOException $e) {
        // Manejo de errores en la consulta
        return array("operacion" => "false " . $sql, "mensaje" => $e->getMessage());
    }

    // Ajuste del SQL para el orden y el límite
    // Primero, agregamos ORDER BY si está presente
    if (isset($requestData['order']) && isset($requestData['order'][0]['column']) && isset($requestData['order'][0]['dir'])) {
        $columna_orden = $columns[$requestData['order'][0]['column']];
        $direccion_orden = strtoupper($requestData['order'][0]['dir']) === 'DESC' ? 'DESC' : 'ASC';
        $sql .= " ORDER BY $columna_orden $direccion_orden";
    }
    // return $sql;
    // Luego, agregamos LIMIT si están presentes start y length
    if (isset($requestData['start']) && isset($requestData['length'])) {
        $start = intval($requestData['start']);
        $length = intval($requestData['length']);
        $sql .= " LIMIT $start, $length";
    }

    try {
        $stmt = $conn->prepare($sql);
        $stmt->execute();
        $result = $stmt->fetchAll(PDO::FETCH_ASSOC);
        //$result = $stmt->fetchAll(PDO::FETCH_ASSOC);
    } catch (PDOException $e) {
        // Manejo de errores en la consulta
        return array("operacion" => "false", "mensaje" => $e->getMessage());
    }
    
    $data = array();
    $data = $result;

    $json_data = array(
        "draw"            => intval( $requestData['draw'] ),   // for every request/draw by clientside , they send a number as a parameter, when they recieve a response/data they first check the draw number, so we are sending same number in draw.
        "recordsTotal"    => intval( $totalData ),  // total number of records
        "recordsFiltered" => intval( $totalFiltered ), // total number of records after searching, if there is no searching then totalFiltered = totalData
        "data"            => $data   // total data array
    );

    return $json_data;  // send data as json format 
}

function obtenerMaxCodigo() {
    // Conectar a la base de datos
    $tabla = $_POST['tabla'];
    $campo_codigo = $_POST['campo_codigo'];
    $conn = ConexionBD();

    // Definir la consulta SQL para obtener el máximo código
    $sql = "SELECT IFNULL(MAX($campo_codigo)+1, 1) AS max_codigo FROM $tabla ;";

    try {
        // Preparar y ejecutar la consulta
        $stmt = $conn->prepare($sql);
        // echo $sql;
        $stmt->execute();

        // Obtener el resultado
        $result = $stmt->fetch(PDO::FETCH_ASSOC);
        
        // Retornar el máximo código
        return array("max_codigo" => $result['max_codigo'] ? intval($result['max_codigo']) : 0);
    } catch (PDOException $e) {
        // Manejo de errores
        return array("max_codigo" => "0");
    }
}

function verificarDuplicidad() {
    // Recibe los datos
    $tabla = $_POST['tabla'];
    $campo = $_POST['campo'];
    $valor = $_POST['valor'];
    $campo_codigo = $_POST['campo_codigo'];
    $codigo = $_POST['codigo'];

    // Conectar a la base de datos
    $conn = ConexionBD();

    // Definir la consulta SQL para verificar duplicidad
    $sql = "SELECT $campo AS resultado FROM $tabla WHERE $campo = :valor AND $campo_codigo != :codigo";

    try {
        // Preparar y ejecutar la consulta
        $stmt = $conn->prepare($sql);
        $stmt->bindParam(':valor', $valor);
        $stmt->bindParam(':codigo', $codigo);
        $stmt->execute();

        // Obtener el resultado
        $result = $stmt->fetch(PDO::FETCH_ASSOC);
        // return $stmt;
        // Retornar si hay registros
        if($result != null){
            return array("resultado" => $result['resultado']);
        }else{
            return array("resultado" => false);
        }
    } catch (PDOException $e) {
        // Manejo de errores
        return array("resultado" => 'error');
    }
}

function guardarTransaccion() {
    
    $tablas = $_POST['tablas'];
    $campos = $_POST['campos'];
    $valores = $_POST['valores'];

    // Separar las tablas
    $arrayTablas = explode(",", $tablas);

    // Separar los campos por tabla
    $arrayCamposPorTabla = explode("|;", $campos);
    $matrisCampos = [];
    
    foreach ($arrayCamposPorTabla as $parte) {
        $matrisCampos[] = explode(',', $parte);
    }
    $valoresPorTabla = explode("%999%", $valores);

    $valoresTabla = [];
    
    for ($x = 0; $x < count($valoresPorTabla); $x++) {
        // Separa cada conjunto de valores por %999%
        $registros = explode("%888%", $valoresPorTabla[$x]);
        foreach ($registros as $registro) {
            // Separa los campos del registro por %777%
            $valoresTabla[$x][] = explode("%777%", $registro);
        }
    }
    $conexion = ConexionBD();

    try {
        // Iniciar la transacción
        $conexion->beginTransaction();

        for ($x = 0; $x < count($arrayTablas); $x++) {
            foreach ($valoresTabla[$x] as $valores) {
                // Crear placeholders
                $placeholders = [];
                foreach ($valores as $index => $valor) {
                    $placeholders[] = ":parametro" . ($index + 1);
                }
                

                // Crear la consulta SQL
                $sql = "INSERT INTO " . $arrayTablas[$x] . " (" . implode(", ", $matrisCampos[$x]) . ") VALUES (" . implode(", ", $placeholders) . ")";
                $stmt = $conexion->prepare($sql);


                // Asignar los valores a los parámetros
                foreach ($valores as $index => $valor) {
                    $stmt->bindParam(":parametro" . ($index + 1), $valores[$index]);
                }
                // return $sql;

                // Ejecutar la consulta
                $stmt->execute();
            }
        }

        $conexion->commit();
        return array("operacion" => "true");
    } catch (PDOException $e) {
        // Revertir la transacción en caso de error
        $conexion->rollBack();
        return array("operacion" => "false", "mensaje" => $e->getMessage());
    }
}
function guardarTransaccion2() {
    // Recibir los datos desde AJAX
    $tabla1 = $_POST['tabla1'];
    $tabla2 = $_POST['tabla2'];
    $campos1 = $_POST['campos1'];
    $campos2 = $_POST['campos2'];
    $valores1 = $_POST['valores1'];
    $valores2 = $_POST['valores2']; // Pueden ser varios registros

    $conexion = ConexionBD();

    // Separar las cadenas en arrays
    $campos_bd1 = explode(",", $campos1);
    $campos_bd2 = explode(",", $campos2);
    $valores_bd1 = explode("|;", $valores1);
    $partes = explode('|;', $valores2);
    
    $num_registros = count($partes);

    // Crear un array para almacenar los datos
    $registros = [];

    foreach ($partes as $parte) {
        // Separar cada parte por el carácter ';'
        $subPartes = explode(';', $parte);
        $registros[] = $subPartes;
    }

    try {
        // Iniciar la transacción
        $conexion->beginTransaction();

        // Insertar en la tabla 1
        $placeholders1 = array_map(function($index) {
            return ":parametro" . ($index + 1);
        }, array_keys($valores_bd1));

        $sql = "INSERT INTO " . $tabla1 . " (" . implode(", ", $campos_bd1) . ") VALUES (" . implode(", ", $placeholders1) . ")";
        $stmt = $conexion->prepare($sql);

        // Asignar los valores a los parámetros
        foreach ($valores_bd1 as $index => $valor) {
            $stmt->bindParam(":parametro" . ($index + 1), $valores_bd1[$index]);
        }
        // Ejecutar la consulta
        $stmt->execute();
        // echo $sql;
        
        // Insertar en la tabla 2
        foreach ($registros as $registro) {
            $placeholders2 = array_map(function($index) {
                return ":parametro" . ($index + 1);
            }, array_keys($registro));
            
            $sql = "INSERT INTO " . $tabla2 . " (" . implode(", ", $campos_bd2) . ") VALUES (" . implode(", ", $placeholders2) . ")";
            $stmt = $conexion->prepare($sql);
            
            // Asignar los valores a los parámetros
            foreach ($registro as $index => $valor) {
                $stmt->bindParam(":parametro" . ($index + 1), $registro[$index]);
            }
            
            // Ejecutar la consulta
            $stmt->execute();
            // echo $sql;
        }

        // Confirmar la transacción
        $conexion->commit();
        return array("operacion" => "true");
    } catch (PDOException $e) {
        // Revertir la transacción en caso de error
        $conexion->rollBack();
        return array("operacion" => "false", "mensaje" => $e->getMessage());
    }
}
function reporteVentas(){
    //recibo los datos y los decodifico con PHP
    $requestData= $_REQUEST;
    $conn = ConexionBD();

    $tabla = "
        ventas_cabecera vc
        LEFT JOIN pacientes p ON vc.cod_paciente_venta = p.cod_paciente

        -- CONSULTAS
        LEFT JOIN ventas_detalle_consultas vdc ON vc.cod_venta = vdc.cod_venta_cabecera
        LEFT JOIN consultas c ON vdc.cod_consulta = c.cod_consulta

        -- PROCEDIMIENTOS INTERNOS
        LEFT JOIN ventas_detalle_procedimiento_interno vdpi ON vc.cod_venta = vdpi.cod_venta_cabecera
        LEFT JOIN procedimientos_internos pi ON vdpi.cod_procedimiento_interno = pi.cod_procedimiento_interno

        -- Médicos de ambas tablas
        LEFT JOIN medicos m 
            ON m.cod_medico = c.cod_medico OR m.cod_medico = pi.cod_medico

    ";
    $condicion = $_POST['condicion'];
    $campos = "
        vc.cod_venta,
        vc.fecha_venta,
        vc.estado_venta,
        CONCAT(p.cod_paciente, ' - ', p.nombre_paciente, ' ', p.apellido_paciente) AS paciente,
        vc.num_factura,

        CONCAT_WS(' / ',
            CASE WHEN COUNT(DISTINCT vdc.cod_consulta) > 0 THEN 'CONSULTA' END,
            CASE WHEN COUNT(DISTINCT vdpi.cod_procedimiento_interno) > 0 THEN 'PROCEDIMIENTO INTERNO' END
        ) AS concepto,

        -- Total por tipo
        vc.total_venta,
        
        -- Médicos (únicos)
        GROUP_CONCAT(DISTINCT CONCAT(m.nombre_medico, ' ', m.apellido_medico) SEPARATOR ', ') AS medico
    ";
    $group = " vc.cod_venta, vc.fecha_venta, paciente, vc.num_factura ";
    
    $sql = "SELECT vc.cod_venta FROM " . $tabla . ";";
    
    try {
        $stmt = $conn->prepare($sql);
        $stmt->execute();
        $totalData = $stmt->rowCount(); // Total de registros sin filtro
        $totalFiltered = $totalData;  // when there is no search parameter then total number rows = total number filtered rows.
    } catch (PDOException $e) {
        // Manejo de errores en la consulta
        return array("operacion" => "false", "mensaje" => $e->getMessage());
    }

    // Crear la consulta SQL
    $sql = "SELECT " . $campos . " FROM " . $tabla . " WHERE 1=1";

    // Agregar condición si existe
    if (!empty($condicion)) {
        $sql .= " AND " . $condicion;
    } 

    if(!empty($requestData['search']['value']) ) {   // if there is a search parameter, $requestData['search']['value'] contains search parameter
        $sql.="";
        $sql.= "  AND (
            vc.cod_venta LIKE '%".$requestData['search']['value']."%' OR 
            vc.fecha_venta LIKE '%".$requestData['search']['value']."%' OR 
            p.cod_paciente LIKE '%".$requestData['search']['value']."%' OR 
            p.nombre_paciente LIKE '%".$requestData['search']['value']."%' OR 
            p.apellido_paciente LIKE '%".$requestData['search']['value']."%' OR 
            vc.total_venta LIKE '%".$requestData['search']['value']."%' OR 
            medico LIKE '%".$requestData['search']['value']."%' 
            )
        ";
    }

    try {
        $stmt = $conn->prepare($sql);
        $stmt->execute();
        $totalFiltered = $stmt->rowCount(); // Total de registros sin filtro
    } catch (PDOException $e) {
        // Manejo de errores en la consulta
        return array("operacion" => "false " . $sql, "mensaje" => $e->getMessage());
    }


    $sql .= " GROUP BY " . $group;

    if (isset($requestData['order']) && isset($requestData['order'][0]['name']) && isset($requestData['order'][0]['dir'])) {
        $columna_orden = $requestData['order'][0]['name'];
        $direccion_orden = strtoupper($requestData['order'][0]['dir']) === 'DESC' ? 'DESC' : 'ASC';
        $sql .= " ORDER BY $columna_orden $direccion_orden";
    }
    // Luego, agregamos LIMIT si están presentes start y length
    if (isset($requestData['start']) && isset($requestData['length'])) {
        $start = intval($requestData['start']);
        $length = intval($requestData['length']);
        $sql .= " LIMIT $start, $length";
    }
    
    try {
        $stmt = $conn->prepare($sql);
        $stmt->execute();
        $result = $stmt->fetchAll(PDO::FETCH_ASSOC);
    } catch (PDOException $e) {
        // Manejo de errores en la consulta
        return array("operacion" => "false", "mensaje" => $e->getMessage());
    }
    
    $data = array();
    $data = $result;

    $json_data = array(
        "draw"            => intval( $requestData['draw'] ),   // para cada solicitud/draw del lado del cliente, envían un número como parámetro; cuando reciben una respuesta/datos primero verifican el número de draw, así que enviamos el mismo número en draw.
        "recordsTotal"    => intval( $totalData ),  // número total de registros
        "recordsFiltered" => intval( $totalFiltered ), // número total de registros después de filtrar; si no hay búsqueda entonces totalFiltered = totalData
        "data"            => $data   // arreglo con todos los datos
    );

    return $json_data;  // send data as json format 
}
function reporteCompras(){
    //recibo los datos y los decodifico con PHP
    $requestData= $_REQUEST;
    $conn = ConexionBD();

    $tabla = "
        compras_cabecera cc
        JOIN proveedores p ON cc.cod_proveedor = p.cod_proveedor
        JOIN compras_detalle cd ON cc.cod_compra_cabecera = cd.cod_compra_cabecera            
    ";
    $condicion = $_POST['condicion'];
    $campos = "
        cc.cod_compra_cabecera,
        cc.fecha_comprobante ,
        p.nombre_proveedor ,
        cc.num_comprobante_compra ,
        cc.condicion_compra ,
        SUM(cd.cant_producto_compra * cd.prec_producto_compra) AS total_compra,
        cc.estado_compra
    ";
    $group = " 
        cc.cod_compra_cabecera,
        cc.fecha_comprobante,
        p.nombre_proveedor,
        cc.num_comprobante_compra,
        cc.condicion_compra,
        cc.estado_compra
    ";
    
    $sql = "SELECT cc.cod_compra_cabecera FROM " . $tabla . ";";
    
    try {
        $stmt = $conn->prepare($sql);
        $stmt->execute();
        $totalData = $stmt->rowCount(); // Total de registros sin filtro
        $totalFiltered = $totalData;  // when there is no search parameter then total number rows = total number filtered rows.
    } catch (PDOException $e) {
        // Manejo de errores en la consulta
        return array("operacion" => "false", "mensaje" => $e->getMessage());
    }

    // Crear la consulta SQL
    $sql = "SELECT " . $campos . " FROM " . $tabla . " WHERE 1=1";

    // Agregar condición si existe
    if (!empty($condicion)) {
        $sql .= " AND " . $condicion;
    } 

    if(!empty($requestData['search']['value']) ) {   // if there is a search parameter, $requestData['search']['value'] contains search parameter
        $sql.="";
        $sql.= "  AND (
            cc.cod_compra_cabecera LIKE '%".$requestData['search']['value']."%' OR 
            cc.fecha_comprobante LIKE '%".$requestData['search']['value']."%' OR 
            p.nombre_proveedor LIKE '%".$requestData['search']['value']."%' OR 
            cc.num_comprobante_compra LIKE '%".$requestData['search']['value']."%' OR 
            cc.condicion_compra LIKE '%".$requestData['search']['value']."%' OR 
            cc.estado_compra LIKE '%".$requestData['search']['value']."%'
            )
        ";
    }

    try {
        $stmt = $conn->prepare($sql);
        $stmt->execute();
        $totalFiltered = $stmt->rowCount(); // Total de registros sin filtro
    } catch (PDOException $e) {
        // Manejo de errores en la consulta
        return array("operacion" => "false " . $sql, "mensaje" => $e->getMessage());
    }


    $sql .= " GROUP BY " . $group;

    if (isset($requestData['order']) && isset($requestData['order'][0]['name']) && isset($requestData['order'][0]['dir'])) {
        $columna_orden = $requestData['order'][0]['name'];
        $direccion_orden = strtoupper($requestData['order'][0]['dir']) === 'DESC' ? 'DESC' : 'ASC';
        $sql .= " ORDER BY $columna_orden $direccion_orden";
    }
    // Luego, agregamos LIMIT si están presentes start y length
    if (isset($requestData['start']) && isset($requestData['length'])) {
        $start = intval($requestData['start']);
        $length = intval($requestData['length']);
        $sql .= " LIMIT $start, $length";
    }
    
    try {
        $stmt = $conn->prepare($sql);
        $stmt->execute();
        $result = $stmt->fetchAll(PDO::FETCH_ASSOC);
    } catch (PDOException $e) {
        // Manejo de errores en la consulta
        return array("operacion" => "false", "mensaje" => $e->getMessage());
    }
    
    $data = array();
    $data = $result;

    $json_data = array(
        "draw"            => intval( $requestData['draw'] ),   // para cada solicitud/draw del lado del cliente, envían un número como parámetro; cuando reciben una respuesta/datos primero verifican el número de draw, así que enviamos el mismo número en draw.
        "recordsTotal"    => intval( $totalData ),  // número total de registros
        "recordsFiltered" => intval( $totalFiltered ), // número total de registros después de filtrar; si no hay búsqueda entonces totalFiltered = totalData
        "data"            => $data   // arreglo con todos los datos
    );

    return $json_data;  // send data as json format 
}
function reporteMtoProductos(){
    //recibo los datos y los decodifico con PHP
    $requestData= $_REQUEST;
    $conn = ConexionBD();

    $tabla = "
        movimiento_productos mp
        JOIN detalle_movimiento_productos dmp ON mp.cod_movimiento_producto = dmp.cod_cabecera_movimiento_producto   
    ";
    $condicion = $_POST['condicion'];
    $campos = "
        mp.cod_movimiento_producto,
        mp.fecha_movimiento_producto,
        mp.concepto_movimiento_producto,
        SUM(dmp.cantidad * dmp.precio) AS total,
        mp.estado_movimiento
    ";
    $group = " 
        mp.cod_movimiento_producto,
        mp.fecha_movimiento_producto,
        mp.concepto_movimiento_producto,
        mp.estado_movimiento
    ";
    
    $sql = "SELECT mp.cod_movimiento_producto FROM " . $tabla . ";";
    
    try {
        $stmt = $conn->prepare($sql);
        $stmt->execute();
        $totalData = $stmt->rowCount(); // Total de registros sin filtro
        $totalFiltered = $totalData;  // when there is no search parameter then total number rows = total number filtered rows.
    } catch (PDOException $e) {
        // Manejo de errores en la consulta
        return array("operacion" => "false", "mensaje" => $e->getMessage());
    }

    // Crear la consulta SQL
    $sql = "SELECT " . $campos . " FROM " . $tabla . " WHERE 1=1";

    // Agregar condición si existe
    if (!empty($condicion)) {
        $sql .= " AND " . $condicion;
    } 

    if(!empty($requestData['search']['value']) ) {   // if there is a search parameter, $requestData['search']['value'] contains search parameter
        $sql.="";
        $sql.= "  AND (
            mp.cod_movimiento_producto LIKE '%".$requestData['search']['value']."%' OR 
            mp.fecha_movimiento_producto LIKE '%".$requestData['search']['value']."%' OR 
            mp.concepto_movimiento_producto LIKE '%".$requestData['search']['value']."%' OR 
            mp.estado_movimiento LIKE '%".$requestData['search']['value']."%'
            )
        ";
    }

    try {
        $stmt = $conn->prepare($sql);
        $stmt->execute();
        $totalFiltered = $stmt->rowCount(); // Total de registros sin filtro
    } catch (PDOException $e) {
        // Manejo de errores en la consulta
        return array("operacion" => "false " . $sql, "mensaje" => $e->getMessage());
    }


    $sql .= " GROUP BY " . $group;

    if (isset($requestData['order']) && isset($requestData['order'][0]['name']) && isset($requestData['order'][0]['dir'])) {
        $columna_orden = $requestData['order'][0]['name'];
        $direccion_orden = strtoupper($requestData['order'][0]['dir']) === 'DESC' ? 'DESC' : 'ASC';
        $sql .= " ORDER BY $columna_orden $direccion_orden";
    }
    // Luego, agregamos LIMIT si están presentes start y length
    if (isset($requestData['start']) && isset($requestData['length'])) {
        $start = intval($requestData['start']);
        $length = intval($requestData['length']);
        $sql .= " LIMIT $start, $length";
    }
    
    try {
        $stmt = $conn->prepare($sql);
        $stmt->execute();
        $result = $stmt->fetchAll(PDO::FETCH_ASSOC);
    } catch (PDOException $e) {
        // Manejo de errores en la consulta
        return array("operacion" => "false", "mensaje" => $e->getMessage());
    }
    
    $data = array();
    $data = $result;

    $json_data = array(
        "draw"            => intval( $requestData['draw'] ),   // para cada solicitud/draw del lado del cliente, envían un número como parámetro; cuando reciben una respuesta/datos primero verifican el número de draw, así que enviamos el mismo número en draw.
        "recordsTotal"    => intval( $totalData ),  // número total de registros
        "recordsFiltered" => intval( $totalFiltered ), // número total de registros después de filtrar; si no hay búsqueda entonces totalFiltered = totalData
        "data"            => $data   // arreglo con todos los datos
    );

    return $json_data;  // send data as json format 
}
function arqueoCaja(){
    //recibo los datos y los decodifico con PHP
    $requestData= $_REQUEST;
    $conn = ConexionBD();

    $tabla = "
        ventas_cabecera vc
        LEFT JOIN pacientes p ON vc.cod_paciente_venta = p.cod_paciente

        -- CONSULTAS
        LEFT JOIN ventas_detalle_consultas vdc ON vc.cod_venta = vdc.cod_venta_cabecera
        LEFT JOIN consultas c ON vdc.cod_consulta = c.cod_consulta

        -- PROCEDIMIENTOS INTERNOS
        LEFT JOIN ventas_detalle_procedimiento_interno vdpi ON vc.cod_venta = vdpi.cod_venta_cabecera
        LEFT JOIN procedimientos_internos pi ON vdpi.cod_procedimiento_interno = pi.cod_procedimiento_interno

        -- Médicos de ambas tablas
        LEFT JOIN medicos m 
            ON m.cod_medico = c.cod_medico OR m.cod_medico = pi.cod_medico

        LEFT JOIN metodo_pago_venta mp ON vc.cod_venta = mp.cod_venta_metodo_pago
        
        -- Subconsultas para sumar totales (evita duplicados por joins múltiples)
        LEFT JOIN (
            SELECT vdc.cod_venta_cabecera, SUM(c.precio_consulta) AS total_consulta
            FROM ventas_detalle_consultas vdc
            JOIN consultas c ON vdc.cod_consulta = c.cod_consulta
            GROUP BY vdc.cod_venta_cabecera
        ) c_total ON vc.cod_venta = c_total.cod_venta_cabecera

        LEFT JOIN (
            SELECT vdpi.cod_venta_cabecera, SUM(pi.precio) AS total_pi
            FROM ventas_detalle_procedimiento_interno vdpi
            JOIN procedimientos_internos pi ON vdpi.cod_procedimiento_interno = pi.cod_procedimiento_interno
            GROUP BY vdpi.cod_venta_cabecera
        ) pi_total ON vc.cod_venta = pi_total.cod_venta_cabecera
    ";
    $condicion = $_POST['condicion'];
    $campos = "
        vc.cod_venta,
        vc.fecha_venta,
        CONCAT(p.cod_paciente, ' - ', p.nombre_paciente, ' ', p.apellido_paciente) AS paciente,
        vc.num_factura,

        CONCAT_WS(' / ',
            CASE WHEN COUNT(DISTINCT vdc.cod_consulta) > 0 THEN 'CONSULTA' END,
            CASE WHEN COUNT(DISTINCT vdpi.cod_procedimiento_interno) > 0 THEN 'PROCEDIMIENTO INTERNO' END
        ) AS concepto,

        -- Total por tipo
        SUM(DISTINCT IFNULL(c_total.total_consulta, 0)) + SUM(DISTINCT IFNULL(pi_total.total_pi, 0)) AS total,

        GROUP_CONCAT(DISTINCT mp.metodo_pago_venta SEPARATOR ', ') AS metodos_pago,

        -- Médicos (únicos)
        GROUP_CONCAT(DISTINCT CONCAT(m.nombre_medico, ' ', m.apellido_medico) SEPARATOR ', ') AS medico
    ";
    $group = " vc.cod_venta, vc.fecha_venta, paciente, vc.num_factura ";
    
    $sql = "SELECT vc.cod_venta FROM " . $tabla . ";";
    
    try {
        $stmt = $conn->prepare($sql);
        $stmt->execute();
        $totalData = $stmt->rowCount(); // Total de registros sin filtro
        $totalFiltered = $totalData;  // when there is no search parameter then total number rows = total number filtered rows.
    } catch (PDOException $e) {
        // Manejo de errores en la consulta
        return array("operacion" => "false", "mensaje" => $e->getMessage());
    }

    // Crear la consulta SQL
    $sql = "SELECT " . $campos . " FROM " . $tabla . " WHERE 1=1";

    // Agregar condición si existe
    if (!empty($condicion)) {
        $sql .= " AND " . $condicion;
    } 

    if(!empty($requestData['search']['value']) ) {   // if there is a search parameter, $requestData['search']['value'] contains search parameter
        $sql.="";
        $sql.= "  AND (
            vc.cod_venta LIKE '%".$requestData['search']['value']."%' OR 
            vc.fecha_venta LIKE '%".$requestData['search']['value']."%' OR 
            p.cod_paciente LIKE '%".$requestData['search']['value']."%' OR 
            p.nombre_paciente LIKE '%".$requestData['search']['value']."%' OR 
            p.apellido_paciente LIKE '%".$requestData['search']['value']."%' OR 
            concepto LIKE '%".$requestData['search']['value']."%' OR 
            total LIKE '%".$requestData['search']['value']."%' OR 
            medico LIKE '%".$requestData['search']['value']."%' 
            )
        ";
    }

    try {
        $stmt = $conn->prepare($sql);
        $stmt->execute();
        $totalFiltered = $stmt->rowCount(); // Total de registros sin filtro
    } catch (PDOException $e) {
        // Manejo de errores en la consulta
        return array("operacion" => "false " . $sql, "mensaje" => $e->getMessage());
    }


    $sql .= " GROUP BY " . $group;

    if (isset($requestData['order']) && isset($requestData['order'][0]['name']) && isset($requestData['order'][0]['dir'])) {
        $columna_orden = $requestData['order'][0]['name'];
        $direccion_orden = strtoupper($requestData['order'][0]['dir']) === 'DESC' ? 'DESC' : 'ASC';
        $sql .= " ORDER BY $columna_orden $direccion_orden";
    }
    // Luego, agregamos LIMIT si están presentes start y length
    if (isset($requestData['start']) && isset($requestData['length'])) {
        $start = intval($requestData['start']);
        $length = intval($requestData['length']);
        $sql .= " LIMIT $start, $length";
    }
    
    try {
        $stmt = $conn->prepare($sql);
        $stmt->execute();
        $result = $stmt->fetchAll(PDO::FETCH_ASSOC);
    } catch (PDOException $e) {
        // Manejo de errores en la consulta
        return array("operacion" => "false", "mensaje" => $e->getMessage());
    }
    
    $data = array();
    $data = $result;

    $json_data = array(
        "recordsTotal"    => intval( $totalData ),  // número total de registros
        "recordsFiltered" => intval( $totalFiltered ), // número total de registros después de filtrar; si no hay búsqueda entonces totalFiltered = totalData
        "data"            => $data   // arreglo con todos los datos
    );

    return $json_data;  // send data as json format 
}
function obtenerDetalleVentas(){
    $codigo = $_POST['codigo'];
    $conexion = ConexionBD();
    $sql = "
        SELECT 
            'ventas_detalle_consultas' AS tabla,
            '10%' AS iva,
            c.cod_consulta AS cod_venta,
            CONCAT('CONSULTA, ', es.nom_especialidad) AS descripcion,
            '1' AS cantidad,
            c.precio_consulta AS precio,
            c.precio_consulta AS total
        FROM 
            ventas_detalle_consultas vdc
        JOIN 
            consultas c ON vdc.cod_consulta = c.cod_consulta
        JOIN 
            especialidades es ON c.cod_especialidad = es.cod_especialidad
        WHERE 
            vdc.cod_venta_cabecera = " . $codigo . " 

        UNION ALL

        SELECT 
            'ventas_detalle_procedimiento_interno' AS tabla,
            p.tipo_iva_producto AS iva,
            pro.cod_procedimiento_interno AS cod_venta,
            p.descripcion_producto AS descripcion,
            pro.cantidad AS cantidad,
            pro.precio AS precio,
            (pro.cantidad * pro.precio) AS total
        FROM 
            ventas_detalle_procedimiento_interno vdp
        JOIN 
            procedimientos_internos pro ON vdp.cod_procedimiento_interno = pro.cod_procedimiento_interno
        JOIN 
            productos p ON pro.cod_producto = p.cod_producto
        WHERE 
            vdp.cod_venta_cabecera = " . $codigo . ";
    ";

    try {
        $stmt = $conexion->prepare($sql);
        $stmt->execute();
        $result = $stmt->fetchAll(PDO::FETCH_ASSOC);
        return $result;
    } catch (PDOException $e)    {
        // Manejo de errores en la consulta
        return array("operacion" => "false " . $sql, "mensaje" => $e->getMessage());
    }
}
function setMovimientoCobro(){
    $codigo = $_POST['codigo'];
    $codigoCobro = $_POST['codigo_cobro'];

    $conexion = ConexionBD();
    
    // Preparar la consulta SQL
    $sql = "
        -- Actualizar en consultas
        UPDATE consultas 
        SET movimiento_cobro = " . $codigoCobro . "  
        WHERE cod_consulta = " . $codigo ."; 

        -- Actualizar en procedimientos internos
        UPDATE procedimientos_internos 
        SET movimiento_cobro = " . $codigoCobro . "
        WHERE cod_procedimiento_interno = " . $codigo . "; 

    ";
    

    try {
        // Preparar y ejecutar la consulta
        $stmt = $conexion->prepare($sql);
        $stmt->execute();
        
        return array("operacion" => "true");
    } catch (PDOException $e) {
        // Manejo de errores
        return array("operacion" => "false", "mensaje" => $e->getMessage());
    }
}
function obtenerDeudas(){
    $condicion = $_POST['condicion'];
    
    $conexion = ConexionBD();
    
    // Preparar la consulta SQL
    $sql = "
        -- 👇 Reemplazá 123 por el código del paciente que querés consultar
        SELECT 
            'ventas_detalle_consultas' AS tabla,
            '10%' AS iva,
            c.cod_consulta AS cod_venta,
            c.fecha_consulta AS fecha,
            CONCAT('CONSULTA, ', es.nom_especialidad) AS descripcion,
            '1' AS cantidad,
            c.precio_consulta AS precio,
            c.precio_consulta AS total
        FROM 
            consultas c
        JOIN 
            especialidades es ON c.cod_especialidad = es.cod_especialidad
        WHERE 
            c.movimiento_cobro IS NULL
            AND " . $condicion . "

        UNION ALL

        SELECT 
            'ventas_detalle_procedimiento_interno' AS tabla,
            p.tipo_iva_producto AS iva,
            pro.cod_procedimiento_interno AS cod_venta,
            pro.fecha_procedimiento_interno AS fecha,
            p.descripcion_producto AS descripcion,
            pro.cantidad AS cantidad,
            pro.precio AS precio,
            (pro.cantidad * pro.precio) AS total
        FROM 
            procedimientos_internos pro
        JOIN 
            productos p ON pro.cod_producto = p.cod_producto
        WHERE 
            pro.movimiento_cobro IS NULL
            AND " . $condicion . ";

    ";
    

    try {
        $stmt = $conexion->prepare($sql);
        $stmt->execute();
        $result = $stmt->fetchAll(PDO::FETCH_ASSOC);
        return $result;
    } catch (PDOException $e)    {
        // Manejo de errores en la consulta
        return array("operacion" => "false " . $sql, "mensaje" => $e->getMessage());
    }
}
function obtenerDeudasPorFecha(){
    $requestData= $_REQUEST;
    $fechaDesde =  $_POST['fechaDesde'];
    $fechaHasta =  $_POST['fechaHasta'];
    $sql = '';
    if(isset( $_POST['cod_paciente']) && $_POST['cod_paciente'] != ''){
        $sql .= "
            SELECT 
                'ventas_detalle_consultas' AS tabla,
                '10%' AS iva,
                c.cod_consulta AS cod_venta,
                c.fecha_consulta AS fecha,
                pac.cod_paciente,
                pac.nombre_paciente,
                pac.apellido_paciente,
                CONCAT('CONSULTA, ', es.nom_especialidad) AS descripcion,
                '1' AS cantidad,
                c.precio_consulta AS precio,
                c.precio_consulta AS total
            FROM 
                consultas c
            JOIN 
                especialidades es ON c.cod_especialidad = es.cod_especialidad
            JOIN 
                pacientes pac ON c.cod_paciente = pac.cod_paciente
            WHERE 
                c.movimiento_cobro IS NULL AND c.estado_consulta = 'ACTIVO'
                AND c.fecha_consulta >= '" . $fechaDesde . "' AND c.fecha_consulta <= '" . $fechaHasta . "' AND c.cod_paciente = " .  $_POST['cod_paciente'] . " 
    
            UNION ALL
    
            SELECT 
                'ventas_detalle_procedimiento_interno' AS tabla,
                p.tipo_iva_producto AS iva,
                pro.cod_procedimiento_interno AS cod_venta,
                pro.fecha_procedimiento_interno AS fecha,
                pac.cod_paciente,
                pac.nombre_paciente,
                pac.apellido_paciente,
                p.descripcion_producto AS descripcion,
                pro.cantidad AS cantidad,
                pro.precio AS precio,
                (pro.cantidad * pro.precio) AS total
            FROM 
                procedimientos_internos pro
            JOIN 
                productos p ON pro.cod_producto = p.cod_producto
            JOIN 
                pacientes pac ON pro.cod_paciente = pac.cod_paciente
            WHERE 
                pro.movimiento_cobro IS NULL AND pro.estado_procedimiento = 'ACTIVO'
                AND pro.fecha_procedimiento_interno >= '" . $fechaDesde . "' AND pro.fecha_procedimiento_interno <= '" . $fechaHasta . "' AND pro.cod_paciente = " . $_POST['cod_paciente'] . ";
    
        ";
    }else{
        $sql .= "
            SELECT 
                'ventas_detalle_consultas' AS tabla,
                '10%' AS iva,
                c.cod_consulta AS cod_venta,
                c.fecha_consulta AS fecha,
                pac.cod_paciente,
                pac.nombre_paciente,
                pac.apellido_paciente,
                CONCAT('CONSULTA, ', es.nom_especialidad) AS descripcion,
                '1' AS cantidad,
                c.precio_consulta AS precio,
                c.precio_consulta AS total
            FROM 
                consultas c
            JOIN 
                especialidades es ON c.cod_especialidad = es.cod_especialidad
            JOIN 
                pacientes pac ON c.cod_paciente = pac.cod_paciente
            WHERE 
                c.movimiento_cobro IS NULL AND c.estado_consulta = 'ACTIVO'
                AND c.fecha_consulta >= '".$fechaDesde."' AND c.fecha_consulta <= '".$fechaHasta."'

            UNION ALL

            SELECT 
                'ventas_detalle_procedimiento_interno' AS tabla,
                p.tipo_iva_producto AS iva,
                pro.cod_procedimiento_interno AS cod_venta,
                pro.fecha_procedimiento_interno AS fecha,
                pac.cod_paciente,
                pac.nombre_paciente,
                pac.apellido_paciente,
                p.descripcion_producto AS descripcion,
                pro.cantidad AS cantidad,
                pro.precio AS precio,
                (pro.cantidad * pro.precio) AS total
            FROM 
                procedimientos_internos pro
            JOIN 
                productos p ON pro.cod_producto = p.cod_producto
            JOIN 
                pacientes pac ON pro.cod_paciente = pac.cod_paciente
            WHERE 
                pro.movimiento_cobro IS NULL  AND pro.estado_procedimiento = 'ACTIVO'
                AND pro.fecha_procedimiento_interno >= '".$fechaDesde."' AND pro.fecha_procedimiento_interno <= '".$fechaHasta."';

            ";
    }
    $conexion = ConexionBD();

    try {
        $stmt = $conexion->prepare($sql);
        $stmt->execute();
        $totalData = $stmt->rowCount();
        $result = $stmt->fetchAll(PDO::FETCH_ASSOC);
        // return $result;
    } catch (PDOException $e)    {
        // Manejo de errores en la consulta
        return array("operacion" => "false " . $sql, "mensaje" => $e->getMessage());
    }
    $data = $result;

    $json_data = array(
        "draw"            => intval( $requestData['draw'] ),   // for every request/draw by clientside , they send a number as a parameter, when they recieve a response/data they first check the draw number, so we are sending same number in draw.
        "recordsTotal"    => intval( $totalData ),  // total number of records
        "recordsFiltered" => intval( $totalData ), // total number of records after searching, if there is no searching then totalFiltered = totalData
        "data"            => $data   // total data array
    );
    return $json_data;
}









echo json_encode($jsondata);
?>