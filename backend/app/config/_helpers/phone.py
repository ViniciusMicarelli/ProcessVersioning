import re


def phone_validator(phone: str):
    if not phone:
        raise ValueError("Telefone é obrigatório")


    numeros = re.sub(r"\D", "", phone)

    if len(numeros) == 11:
        ddd = numeros[:2]
        nono = numeros[2]
        numero = numeros[3:]

        if nono != "9":
            raise ValueError(
                "Telefone com 11 dígitos deve ser celular e conter o dígito 9 após o DDD"
            )

        if len(numero) != 8:
            raise ValueError("Celular deve conter 8 dígitos após o 9")

        return numeros

    if len(numeros) == 10:
        numero = numeros[2:]

        if len(numero) != 8:
            raise ValueError("Telefone fixo deve conter 8 dígitos")

        return numeros

    raise ValueError("Telefone inválido: deve conter DDD + número")