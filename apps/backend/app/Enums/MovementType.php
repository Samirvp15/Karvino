<?php

namespace App\Enums;

enum MovementType: string
{
    case Initial = 'AJUSTE_INICIAL';
    case Entry = 'INGRESO';
    case Exit = 'SALIDA';
}
