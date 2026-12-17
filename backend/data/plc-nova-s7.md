# Manual del PLC NOVA-S7

> Equipo ficticio, creado para la demo.

## Descripción general
El NOVA-S7 es un controlador lógico programable modular con CPU de 1 MB de memoria, 16 entradas digitales, 12 salidas a relé y 4 entradas analógicas 4-20 mA. Alimentación 24 VDC. Comunicación Ethernet (Modbus TCP) y RS-485 (Modbus RTU).

## Indicadores LED
- RUN verde fijo: programa en ejecución normal.
- RUN verde intermitente: CPU en modo STOP.
- ERR rojo fijo: falla de hardware o error grave de programa; revisar el buffer de diagnóstico.
- ERR rojo intermitente: falla de comunicación con un módulo de expansión.
- BAT amarillo: batería de respaldo baja; reemplazar dentro de los 30 días.

## Reemplazo de batería
La batería de respaldo (CR2032) mantiene el reloj y los datos retentivos. Se reemplaza cada 3 años o cuando se enciende el LED BAT. Reemplazar con el PLC energizado para no perder los datos retentivos, usando guantes dieléctricos.

## Conexión de sensores analógicos
Las entradas analógicas aceptan 4-20 mA a dos o cuatro hilos. Usar cable mallado con la malla conectada a tierra solo del lado del tablero. Una lectura menor a 3,8 mA indica cable cortado; mayor a 20,5 mA indica cortocircuito o sensor saturado.

## Backup del programa
Realizar backup del programa antes de cualquier modificación y una vez por mes, con el software NOVA-Studio. Guardar los archivos en el servidor de ingeniería con el formato PLANTA_LINEA_FECHA.
