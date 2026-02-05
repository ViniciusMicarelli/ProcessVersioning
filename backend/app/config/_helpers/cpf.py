

def validate_and_format_cpf(cpf: str) -> str:
    
    if not cpf:
        raise ValueError("CPF é obrigatório")

    cpf = cpf.strip().replace(".", "").replace("-", "")
    
    if len(cpf) > 11:
        raise ValueError("CPF inválido")
    
    if len(cpf) < 11:
        cpf = cpf.zfill(11)
        
    return f"{cpf[:3]}.{cpf[3:6]}.{cpf[6:9]}-{cpf[9:]}"


if __name__ == "__main__":
    ...