# Manual del caudalímetro electromagnético FX-200

> Equipo ficticio, creado para la demo.

## Descripción general
El FX-200 es un caudalímetro electromagnético para líquidos conductivos (conductividad mínima 5 µS/cm). Rango de medición de 0,1 a 10 m/s, precisión ±0,5 % del valor leído. Salida analógica 4-20 mA, salida de pulsos y comunicación Modbus RTU (RS-485).

## Instalación
- Instalar con al menos 5 diámetros de tubería recta aguas arriba y 3 diámetros aguas abajo.
- La tubería debe estar siempre llena; en tramos verticales, el flujo debe ser ascendente.
- Conectar los anillos de puesta a tierra a ambos lados del sensor cuando la tubería sea plástica.
- Torque de los bulones de brida: 40 N·m para DN50, 60 N·m para DN80.

## Calibración
- La calibración de cero se realiza cada 6 meses o después de cualquier intervención en la línea.
- La verificación de span contra un caudalímetro patrón se realiza una vez al año.
- Para la calibración de cero: detener el flujo con la tubería llena, esperar 2 minutos de estabilización y ejecutar el menú Config > Calibración > Cero.
- Herramientas necesarias: multímetro con medición de 4-20 mA, destornillador aislado, notebook con software FX-Config y cable USB-RS485.
- Registrar cada calibración en la planilla MANT-07 con fecha, operario y valor medido.

## Códigos de error
- E01 — Tubería vacía: el sensor detecta electrodos al aire. Verificar llenado de la línea.
- E02 — Sobrecaudal: la velocidad supera 10 m/s. Revisar dimensionamiento.
- E05 — Falla de bobina: medir resistencia de bobina (valor normal 30-60 Ω). Fuera de rango → reemplazar sensor.
- E09 — Error de comunicación Modbus: verificar dirección del esclavo (por defecto 1), baudrate (por defecto 9600) y terminación de 120 Ω.

## Seguridad
Antes de abrir la bornera, cortar alimentación (24 VDC) y aplicar bloqueo y etiquetado (LOTO). No desmontar el sensor con la línea presurizada.
