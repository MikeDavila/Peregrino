# Archivo puramente didáctico para mostrar for, while, match-case y try/except.

def ejemplo_for_sumar(lista_numeros: list[int]) -> int:
    """
    'for': recorre elementos de una lista y acumula un resultado.
    """
    total = 0
    for numero in lista_numeros:  # for = repetir para cada elemento de la lista
        total += numero
    return total

def ejemplo_while_contador(limite: int) -> int:
    """
    'while': repite mientras la condición sea verdadera.
    """
    contador = 0
    while contador < limite:  # while = repetir hasta que contador ya no sea < limite
        contador += 1
    return contador

def ejemplo_match_case(estado: str) -> str:
    """
    'match-case': selecciona bloque según el valor (similar a switch/case).
    """
    match estado:
        case "DRAFT":
            return "Borrador"
        case "PAID":
            return "Pagado"
        case "ANSWERED":
            return "Respondido"
        case _:
            return "Otro"

def ejemplo_try_except(dividendo: int, divisor: int) -> float:
    """
    'try/except' (try-catch): intenta una operación y captura errores si ocurren.
    """
    try:
        return dividendo / divisor
    except ZeroDivisionError:
        return float("inf")  # infinito si divisor es cero
